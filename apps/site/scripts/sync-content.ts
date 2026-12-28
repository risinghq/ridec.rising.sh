/** Writes what the editor publishes to the files of the site: `sync-content.ts EDITOR_URL`. */
import { $ } from "bun";
import { existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Picture, Published } from "../../editor/src/published";
import { addMissingPosters } from "./posters";

const data = join(import.meta.dirname, "../src/data");
const articles = join(import.meta.dirname, "../src/articles");
const slides = join(articles, "slides");

async function ask(url: URL): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  return response;
}

/** An editor that answers with nothing is broken. It must not empty the site. */
function refuseEmpty(published: Published): void {
  for (const part of ["talks", "people", "playlists", "articles"] as const) {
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
async function writePictures(pictures: Picture[], editor: string): Promise<void> {
  const names = pictures.map(({ name }) => checkName(name, /^[a-z0-9-]+\.[a-z0-9]+$/));

  await Promise.all(
    pictures.map(async ({ url }, index) => {
      const file = join(slides, names[index]);
      if (existsSync(file)) return;
      writeFileSync(file, await (await ask(new URL(url, editor))).bytes());
    }),
  );
  for (const old of readdirSync(slides)) {
    if (!names.includes(old)) rmSync(join(slides, old));
  }
}

const [editor] = process.argv.slice(2);
if (!editor) throw new Error("Give the address of the editor");

const published: Published = await (await ask(new URL("/contenido.json", editor))).json();
refuseEmpty(published);

writeRecords("talks.json", published.talks);
writeRecords("people.json", published.people);
writeRecords("playlists.json", published.playlists);
await writePictures(published.pictures, editor);
await addMissingPosters(published.talks.map((talk) => checkName(talk.id, /^[\w-]{11}$/)));
writeArticles(published.articles);
await $`bunx oxfmt ${data} ${articles}`.quiet();

for (const problem of published.problems) console.warn(problem);
console.log(`${published.talks.length} talks, ${published.articles.length} articles`);
