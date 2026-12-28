import { createHash } from "node:crypto";
import { route } from "../data/playlists";
import { playsHere, talkUrl, year, youtubeUrl, type Talk } from "../data/talks";
import { passagesOf } from "../data/transcripts";
import { gapsOf, packPlaces, type Places } from "./packing";
import {
  BLOCK_PASSAGES,
  commonFile,
  rootsIn,
  START_LETTERS,
  type Said,
  type SearchTable,
  type WordFile,
} from "./words";

/** A root in more than this share of the passages is common. */
const COMMON_SHARE = 0.12;

/** The talks that have a transcript, in the order of the orbit. */
export const spokenTalks: Talk[] = route.filter((talk) => passagesOf(talk).length > 0);

const passages = spokenTalks.flatMap(passagesOf);

function placesOfRoots(): Map<string, Places> {
  const roots = new Map<string, Places>();

  passages.forEach(({ text }, passage) => {
    rootsIn(text).forEach((root, place) => {
      const places: Places = roots.get(root) ?? new Map();
      places.set(passage, [...(places.get(passage) ?? []), place]);
      roots.set(root, places);
    });
  });

  return roots;
}

const roots = placesOfRoots();

const common = [...roots]
  .filter(([, places]) => places.size > passages.length * COMMON_SHARE)
  .map(([root]) => root);

/** The word files by name. */
export const wordFiles = new Map<string, WordFile>();

for (const [root, places] of roots) {
  const name = common.includes(root) ? commonFile(root) : root.slice(0, START_LETTERS);
  const file = wordFiles.get(name) ?? {};
  file[root] = packPlaces(places);
  wordFiles.set(name, file);
}

/** Who says what, in the blocks that the search page loads. */
export function blocksOf(talk: Talk): Said[][] {
  const said = passagesOf(talk).map(({ name, text }): Said => [name, text]);
  const count = Math.ceil(said.length / BLOCK_PASSAGES);

  return Array.from({ length: count }, (_, block) =>
    said.slice(block * BLOCK_PASSAGES, (block + 1) * BLOCK_PASSAGES),
  );
}

/** Part of the address of every file, so a browser can keep a file for good. */
export const version = createHash("sha256")
  .update(JSON.stringify([[...wordFiles], spokenTalks.map(blocksOf)]))
  .digest("hex")
  .slice(0, 10);

export function searchTable(): SearchTable {
  const talks = spokenTalks.map((talk) => ({
    url: talkUrl(talk),
    said: `/dichos/${version}/${talk.slug}`,
    title: talk.title,
    facts: [talk.speaker, year(talk)].filter(Boolean).join(", "),
    stop: route.indexOf(talk),
    starts: gapsOf(passagesOf(talk).map(({ second }) => second)),
    seconds: talk.seconds,
    youtube: playsHere(talk) ? undefined : youtubeUrl(talk, 0),
  }));

  const starts = [...wordFiles.keys()].filter((name) => name.length <= START_LETTERS);
  return { talks, common, words: `/palabras/${version}`, starts };
}
