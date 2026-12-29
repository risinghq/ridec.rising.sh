/** Writes what the editor publishes to the files of the site: `sync-content.ts EDITOR_URL`. */
import { $ } from "bun";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";
import type { Picture, Published } from "../../editor/src/published";

const data = join(import.meta.dirname, "../src/data");
const articles = join(import.meta.dirname, "../src/articles");
const slides = join(articles, "slides");
const photos = join(import.meta.dirname, "../src/photos");

/** A little more than the widest a page asks for. */
const PHOTO_WIDTH = 2000;

const [editor] = process.argv.slice(2);
if (!editor) throw new Error("Give the address of the editor");

async function ask(url: URL): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  return response;
}

/** An editor that answers with nothing is broken. It must not empty the site. */
function refuseEmpty(published: Published): void {
  const parts = ["talks", "people", "playlists", "groups", "events", "articles"] as const;

  for (const part of parts) {
    if (!(published[part]?.length > 0)) throw new Error(`The editor sent no ${part}`);
  }
}

/** A name becomes part of a path, so it is only letters, digits and hyphens. */
function checkName(name: string, pattern: RegExp): string {
  if (!pattern.test(name)) throw new Error(`"${name}" is not a file name`);
  return name;
}

function writeRecords(name: string, records: unknown[]): void {
  writeFileSync(join(data, name), `${JSON.stringify(records, null, 2)}\n`);
}

function writeArticles(published: Published["articles"]): void {
  const files = published.map(({ slug }) => `${checkName(slug, /^[a-z0-9-]+$/)}.md`);

  for (const old of readdirSync(articles)) {
    if (old.endsWith(".md") && !files.includes(old)) rmSync(join(articles, old));
  }
  published.forEach(({ markdown }, index) => {
    writeFileSync(join(articles, files[index]), markdown);
  });
}

/** The name changes with the picture, so one that is here is up to date. */
async function writePictures(
  folder: string,
  pictures: Picture[],
  prepare: (picture: Uint8Array) => Promise<Uint8Array>,
): Promise<void> {
  const names = pictures.map(({ name }) =>
    checkName(name, /^([a-z0-9-]+\/)?[a-z0-9-]+\.[a-z0-9]+$/),
  );

  await Promise.all(
    pictures.map(async ({ url }, index) => {
      const file = join(folder, names[index]);
      if (existsSync(file)) return;

      const response = await ask(new URL(url, editor));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, await prepare(await response.bytes()));
    }),
  );

  const present = readdirSync(folder, { recursive: true, withFileTypes: true });
  for (const entry of present.filter((entry) => entry.isFile())) {
    const file = join(entry.parentPath, entry.name);
    if (!names.includes(relative(folder, file))) rmSync(file);
  }
}

async function asUploaded(picture: Uint8Array): Promise<Uint8Array> {
  return picture;
}

/** The repository is public, so where a photo was taken and with what stays out of it. */
async function withoutCameraData(photo: Uint8Array): Promise<Uint8Array> {
  return sharp(photo)
    .autoOrient()
    .resize({ width: PHOTO_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

const published: Published = await (await ask(new URL("/contenido.json", editor))).json();
refuseEmpty(published);

writeRecords("talks.json", published.talks);
writeRecords("people.json", published.people);
writeRecords("playlists.json", published.playlists);
writeRecords("groups.json", published.groups);
writeRecords("events.json", published.events);
await writePictures(photos, published.photos, withoutCameraData);
await writePictures(slides, published.pictures, asUploaded);
writeArticles(published.articles);
await $`bunx oxfmt ${data} ${articles}`.quiet();

for (const problem of published.problems) console.warn(problem);
console.log(`${published.talks.length} talks, ${published.articles.length} articles`);
