import { route } from "../data/playlists";
import { playsHere, talkUrl, year, youtubeUrl, type Talk } from "../data/talks";
import { rootsIn, SHARD_LETTERS, type SearchTable, type WordShard } from "./words";

export type Passage = readonly [second: number, text: string];

/** A root in more than this share of the passages is left out of the index. */
const COMMON_SHARE = 0.12;

const files = import.meta.glob<string>("../transcripts/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function passagesOf(talk: Talk): Passage[] {
  const file = files[`../transcripts/${talk.id}.txt`] ?? "";

  return file
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [second, text] = line.split("\t");
      return [Number(second), text];
    });
}

/** The talks that YouTube has subtitles for, in the order of the orbit. */
export const spokenTalks: Talk[] = route.filter((talk) => passagesOf(talk).length > 0);

/** The passages that hold each root. They are counted through all the talks. */
function indexWords(): { found: Map<string, number[]>; common: string[] } {
  const passages = spokenTalks.flatMap(passagesOf);
  const found = new Map<string, number[]>();

  passages.forEach(([, text], number) => {
    for (const root of new Set(rootsIn(text))) {
      if (root.length < SHARD_LETTERS) continue;

      const numbers = found.get(root);
      if (numbers) numbers.push(number);
      else found.set(root, [number]);
    }
  });

  const common = [...found]
    .filter(([, numbers]) => numbers.length > passages.length * COMMON_SHARE)
    .map(([root]) => root);

  for (const root of common) found.delete(root);
  return { found, common };
}

const { found, common } = indexWords();

export function wordShards(): Map<string, WordShard> {
  const shards = new Map<string, WordShard>();

  for (const [root, numbers] of found) {
    const start = root.slice(0, SHARD_LETTERS);
    const shard = shards.get(start) ?? {};
    shard[root] = numbers.map((number, index) => number - (numbers[index - 1] ?? 0));
    shards.set(start, shard);
  }

  return shards;
}

export function searchTable(): SearchTable {
  const table = spokenTalks.map((talk) => ({
    url: talkUrl(talk),
    said: `/dichos/${talk.slug}.json`,
    title: talk.title,
    facts: [talk.speaker, year(talk)].filter(Boolean).join(", "),
    stop: route.indexOf(talk),
    starts: passagesOf(talk).map(([second]) => second),
    seconds: talk.seconds,
    youtube: playsHere(talk) ? undefined : youtubeUrl(talk),
  }));

  return { talks: table, common };
}
