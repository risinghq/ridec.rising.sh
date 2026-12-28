import { getEmDashCollection, getEmDashReferences } from "emdash";
import type { portableTextToMarkdown } from "emdash/client";
import { pictureOf, writeArticle } from "./article";
import { toSeconds } from "./clock";
import type {
  ArticleMatter,
  PersonRecord,
  PlaylistRecord,
  Published,
  TalkRecord,
} from "./published";

type Talk = {
  title: string;
  youtube_id: string;
  about?: string;
  series: string;
  published: string;
  held_in?: number;
  duration: string;
  starts_at?: string;
  breaks?: { from: string; to: string }[];
};

type Person = Omit<PersonRecord, "slug">;

type Playlist = { name: string; about: string; position: number };

type Article = {
  title: string;
  author: string;
  date: string;
  subject: string;
  body: Parameters<typeof portableTextToMarkdown>[0];
  summary?: string;
  cover?: { src?: string; alt?: string; meta?: { storageKey?: string } };
};

/** Published entries, in the order they were written. */
async function entriesOf<Data>(collection: string) {
  const { entries, error } = await getEmDashCollection<string, Data>(collection, {
    status: "published",
    orderBy: { created_at: "asc" },
  });
  if (error) throw error;

  return entries;
}

async function referenced<Data>(collection: string, id: string, field: string) {
  const { entries, error } = await getEmDashReferences<Data>(collection, id, field, { limit: 100 });
  if (error) throw error;

  return entries.map((entry) => entry.data);
}

/** Leaves out the fields nobody filled in. */
function filled<Fields extends object>(fields: Fields): Fields {
  const kept = Object.entries(fields).filter(
    ([, value]) => value != null && value !== "" && !(Array.isArray(value) && value.length === 0),
  );
  return Object.fromEntries(kept) as Fields;
}

async function collectPeople(): Promise<PersonRecord[]> {
  const entries = await entriesOf<Person>("people");

  return entries.map(({ id, data }) =>
    filled({ slug: id, name: data.name, field: data.field, about: data.about }),
  );
}

async function collectTalks(): Promise<TalkRecord[]> {
  const entries = await entriesOf<Talk>("talks");
  const talks = await Promise.all(
    entries.map(async ({ id, data }) => {
      const speakers = await referenced<Person>("talks", id, "speakers");

      return filled({
        id: data.youtube_id,
        slug: id,
        series: data.series,
        title: data.title,
        about: data.about,
        speaker: speakers.map((speaker) => speaker.name).join(" y "),
        heldIn: data.held_in,
        published: data.published,
        seconds: toSeconds(data.duration),
        startsAt: data.starts_at ? toSeconds(data.starts_at) : undefined,
        breaks: data.breaks?.map(({ from, to }) => ({ from: toSeconds(from), to: toSeconds(to) })),
      });
    }),
  );

  return talks.sort((a, b) => a.published.localeCompare(b.published));
}

async function collectPlaylists(): Promise<PlaylistRecord[]> {
  const entries = await entriesOf<Playlist>("playlists");
  const inOrder = entries.sort((a, b) => a.data.position - b.data.position);

  return Promise.all(
    inOrder.map(async ({ id, data }) => {
      const talks = await referenced<Talk>("playlists", id, "talks");
      return {
        id,
        name: data.name,
        about: data.about,
        talks: talks.map((talk) => talk.youtube_id),
      };
    }),
  );
}

async function collectArticles(shown: Set<string>, problems: string[]) {
  const entries = await entriesOf<Article>("articles");
  const articles = await Promise.all(
    entries.map(async ({ id, data }) => {
      const [source] = await referenced<Talk>("articles", id, "from_talk");
      const related = await referenced<Talk>("articles", id, "related");
      const matter: ArticleMatter = {
        title: data.title,
        author: data.author,
        date: data.date,
        subject: data.subject,
      };
      const pictures = [];

      if (source) {
        const address = data.cover?.src ?? data.cover?.meta?.storageKey;
        if (!shown.has(source.youtube_id) || !data.summary || !address || !data.cover?.alt) {
          problems.push(
            `El artículo «${data.title}» sale de una charla. Le falta la charla publicada, el resumen, la portada o la descripción de la portada.`,
          );
          return [];
        }
        const cover = pictureOf(id, mediaUrl(address));
        pictures.push(cover);
        matter.fromTalk = {
          talk: source.youtube_id,
          summary: data.summary,
          cover: `./slides/${cover.name}`,
          coverAlt: data.cover.alt,
        };
      }

      const after = related.map((talk) => talk.youtube_id).filter((talk) => shown.has(talk));
      if (after.length > 0) matter.related = after;

      const article = writeArticle(id, matter, data.body);
      return [{ slug: id, ...article, pictures: [...pictures, ...article.pictures] }];
    }),
  );

  return articles.flat().sort((a, b) => a.slug.localeCompare(b.slug));
}

function mediaUrl(address: string): string {
  return address.includes("/") ? address : `/_emdash/api/media/file/${address}`;
}

/** The site needs each talk in exactly one list, and lists with published talks only. */
function placeTalks(talks: TalkRecord[], playlists: PlaylistRecord[], problems: string[]) {
  const titles = new Map(talks.map((talk) => [talk.id, talk.title]));
  const placed = new Set<string>();

  const lists = playlists.map((playlist) => ({
    ...playlist,
    talks: playlist.talks.filter((id) => {
      if (!titles.has(id)) return false;
      if (!placed.has(id)) return placed.add(id);
      problems.push(`La charla «${titles.get(id)}» está en dos listas. Vale la primera.`);
      return false;
    }),
  }));

  for (const [id, title] of titles) {
    if (!placed.has(id))
      problems.push(`La charla «${title}» no sale en el sitio. Agrégala a una lista de charlas.`);
  }

  return {
    talks: talks.filter((talk) => placed.has(talk.id)),
    playlists: lists.filter((playlist) => playlist.talks.length > 0),
  };
}

export async function collectPublished(): Promise<Published> {
  const problems: string[] = [];
  const people = await collectPeople();
  const { talks, playlists } = placeTalks(await collectTalks(), await collectPlaylists(), problems);
  const articles = await collectArticles(new Set(talks.map((talk) => talk.id)), problems);

  const pictures = new Map(
    articles.flatMap((article) => article.pictures).map((picture) => [picture.name, picture]),
  );

  return {
    talks,
    people,
    playlists,
    articles: articles.map(({ slug, markdown }) => ({ slug, markdown })),
    pictures: [...pictures.values()],
    problems,
  };
}
