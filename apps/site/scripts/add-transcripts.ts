/**
 * Checks new transcripts and adds them to the site.
 *
 * Usage: bun scripts/add-transcripts.ts FOLDER
 *
 * FOLDER holds one ID.txt for each talk, with a passage in each line (second,
 * tab, who speaks or nothing, tab, text), and three lists by talk:
 * chapters.json (second and title), abouts.json, which only fills in the talks
 * that have no description, and starts.json, with the second at which the talk
 * starts and its long silences. A passage has to start at that second.
 */
import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import type { Chapter } from "../src/data/chapters";
import type { Talk } from "../src/data/talks";

const TALKS = "src/data/talks.json";
const CHAPTERS = "src/data/chapters.json";

const folder = process.argv[2];
if (!folder) throw new Error("Say which folder holds the transcripts");

function read<Content>(path: string): Promise<Content> {
  return Bun.file(path).json();
}

function save(path: string, content: unknown): Promise<number> {
  return Bun.write(path, `${JSON.stringify(content, null, 2)}\n`);
}

function secondsOf(id: string, transcript: string): number[] {
  const seconds = transcript
    .trimEnd()
    .split("\n")
    .map((line, number) => {
      if (!/^\d+\t[^\t]*\t[^\t]+$/.test(line))
        throw new Error(`${id}: line ${number + 1} is wrong`);
      return Number(line.split("\t")[0]);
    });

  const isInOrder = seconds.every((second, number) => second >= (seconds[number - 1] ?? 0));
  if (!isInOrder) throw new Error(`${id}: a passage starts before the one above it`);
  return seconds;
}

function checkChapters(id: string, chapters: Chapter[], seconds: number[]): void {
  if (chapters[0].second !== seconds[0]) throw new Error(`${id}: the start has no chapter`);

  chapters.forEach(({ second, title }, number) => {
    if (!seconds.includes(second)) throw new Error(`${id}: no passage starts at ${second}`);
    if (number > 0 && second <= chapters[number - 1].second) {
      throw new Error(`${id}: «${title}» is out of order`);
    }
  });
}

async function checkStart(id: string, start: number): Promise<void> {
  const transcript = await Bun.file(`src/transcripts/${id}.txt`).text();
  if (!secondsOf(id, transcript).includes(start)) {
    throw new Error(`${id}: no passage starts at ${start}, where the talk starts`);
  }
}

const talks = await read<Talk[]>(TALKS);
const chapters = await read<Record<string, Chapter[]>>(CHAPTERS);
const newChapters = await read<Record<string, Chapter[]>>(join(folder, "chapters.json"));
const abouts = await read<Record<string, string>>(join(folder, "abouts.json"));
const starts = await read<Record<string, Pick<Talk, "startsAt" | "breaks">>>(
  join(folder, "starts.json"),
);

function talkOf(id: string): Talk {
  const talk = talks.find((candidate) => candidate.id === id);
  if (!talk) throw new Error(`${id} is not in ${TALKS}`);
  return talk;
}

const files = (await readdir(folder)).filter((name) => name.endsWith(".txt"));

for (const file of files) {
  const id = basename(file, ".txt");
  const talk = talkOf(id);

  const transcript = await Bun.file(join(folder, file)).text();
  const seconds = secondsOf(id, transcript);
  const marks = newChapters[id];
  if (marks) checkChapters(id, marks, seconds);

  await Bun.write(`src/transcripts/${file}`, transcript);
  if (marks) chapters[id] = marks;
  talk.about ??= abouts[id];
}

for (const [id, start] of Object.entries(starts)) {
  if (start.startsAt) await checkStart(id, start.startsAt);
  Object.assign(talkOf(id), start);
}

await save(CHAPTERS, chapters);
await save(TALKS, talks);
console.log(`Added ${files.length} transcripts`);
