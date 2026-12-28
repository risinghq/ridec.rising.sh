/** Fills a new editor with what the site already shows. Run it once per editor. */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { markdownToPortableText } from "emdash/client";
import { parse } from "yaml";
import type { ArticleMatter, TalkRecord } from "../src/published";
import { toClock } from "../src/clock";
import { collections } from "./model";
import people from "../../site/src/data/people.json";
import playlists from "../../site/src/data/playlists.json";
import talks from "../../site/src/data/talks.json";

type Block = ReturnType<typeof markdownToPortableText>[number];

const articles = join(import.meta.dirname, "../../site/src/articles");
const seed = join(import.meta.dirname, "../seed");

function published(id: string, slug: string, data: Record<string, unknown>) {
  return { id, slug, status: "published", data };
}

function personRef(name: string): string {
  const person = people.find((candidate) => candidate.name === name);
  if (!person) throw new Error(`${name} is not in people.json`);
  return `$ref:person-${person.slug}`;
}

function talkRef(id: string): string {
  return `$ref:talk-${id}`;
}

function picture(path: string, alt: string) {
  return { $media: { file: `assets/${basename(path)}`, alt } };
}

function talkEntry(talk: TalkRecord) {
  return published(`talk-${talk.id}`, talk.slug, {
    title: talk.title,
    youtube_id: talk.id,
    speakers: talk.speaker?.split(" y ").map(personRef),
    about: talk.about,
    series: talk.series,
    published: talk.published,
    held_in: talk.heldIn,
    duration: toClock(talk.seconds),
    starts_at: talk.startsAt && toClock(talk.startsAt),
    breaks: talk.breaks?.map(({ from, to }) => ({ from: toClock(from), to: toClock(to) })),
  });
}

/** Pictures that follow each other become one gallery. */
function gatherPictures(blocks: Block[]): Block[] {
  const gathered: Block[] = [];

  for (const block of blocks) {
    if (block._type !== "image") {
      gathered.push(block);
      continue;
    }

    const alt = String(block.alt);
    const image = {
      ...block,
      asset: picture((block.asset as { url: string }).url, alt),
    };
    const previous = gathered.at(-1);

    if (previous?._type === "gallery") {
      (previous.images as Block[]).push(image);
    } else if (previous?._type === "image") {
      gathered.splice(-1, 1, {
        _type: "gallery",
        _key: `gallery-${gathered.length}`,
        images: [previous, image],
      });
    } else {
      gathered.push(image);
    }
  }

  return gathered;
}

function articleEntry(file: string) {
  const [, matter, ...body] = readFileSync(join(articles, file), "utf8").split(/^---$/m);
  const { title, author, date, subject, fromTalk, related }: ArticleMatter = parse(matter);
  const slug = basename(file, ".md");

  return published(`article-${slug}`, slug, {
    title,
    author,
    date,
    subject,
    body: gatherPictures(markdownToPortableText(body.join("---"))),
    from_talk: fromTalk && talkRef(fromTalk.talk),
    summary: fromTalk?.summary,
    cover: fromTalk && picture(fromTalk.cover, fromTalk.coverAlt),
    related: related?.map(talkRef),
  });
}

const content = {
  people: people.map(({ slug, ...person }) => published(`person-${slug}`, slug, person)),
  talks: talks.map(talkEntry),
  playlists: playlists.map(({ id, name, about, talks }, index) =>
    published(`playlist-${id}`, id, {
      name,
      about,
      position: index + 1,
      talks: talks.map(talkRef),
    }),
  ),
  articles: readdirSync(articles)
    .filter((file) => file.endsWith(".md"))
    .map(articleEntry),
};

rmSync(seed, { recursive: true, force: true });
mkdirSync(seed);
cpSync(join(articles, "slides"), join(seed, "assets"), { recursive: true });
writeFileSync(
  join(seed, "seed.json"),
  JSON.stringify({
    version: "1",
    defaultLocale: "es",
    settings: { title: "RIdeC" },
    collections,
    content,
  }),
);
