import { anyOf, phraseOf, type Marker } from "./phrase";
import {
  rootsIn,
  SHARD_LETTERS,
  type Said,
  type SearchTable,
  type SpokenTalk,
  type WordShard,
} from "./words";

export type FoundTalk = {
  talk: SpokenTalk;
  /** The passages of the talk that answer the question. */
  passages: number[];
};

export type Found = {
  talks: FoundTalk[];
  mark: Marker;
  /** Every word of the question is too short or too common to look for. */
  tooPlain?: boolean;
};

const loaded = new Map<string, Promise<unknown>>();

/** Fetches a file once. A failed try is forgotten, so the next one asks again. */
function load<Content>(url: string, missing?: Content): Promise<Content> {
  const known = loaded.get(url);
  if (known) return known as Promise<Content>;

  const request = fetch(url).then((response) => {
    if (response.ok) return response.json();
    if (response.status === 404 && missing) return missing;
    throw new Error(`${url} answered ${response.status}`);
  });

  request.catch(() => loaded.delete(url));
  loaded.set(url, request);
  return request;
}

export function saidIn(talk: SpokenTalk): Promise<Said[]> {
  return load<Said[]>(talk.said);
}

function unpack(gaps: number[]): number[] {
  let number = 0;
  return gaps.map((gap) => (number += gap));
}

/** The passages with this word or, while it is half typed, with any word that starts so. */
async function lookUp(root: string): Promise<{ words: string[]; passages: Set<number> }> {
  const shard = await load<WordShard>(`/palabras/${root.slice(0, SHARD_LETTERS)}.json`, {});
  const words = shard[root] ? [root] : Object.keys(shard).filter((word) => word.startsWith(root));

  return { words, passages: new Set(words.flatMap((word) => unpack(shard[word]))) };
}

/** Splits passages counted through all the talks into the passages of each talk. */
function byTalk(numbers: number[], talks: SpokenTalk[]): FoundTalk[] {
  let before = 0;

  return talks.flatMap((talk) => {
    const first = before;
    const after = first + talk.starts.length;
    before = after;

    const passages = numbers
      .filter((number) => number >= first && number < after)
      .map((number) => number - first)
      .sort((a, b) => a - b);

    return passages.length > 0 ? [{ talk, passages }] : [];
  });
}

/** Keeps only the passages where there is something to mark. */
async function keepMarked(talks: FoundTalk[], mark: Marker): Promise<FoundTalk[]> {
  const kept = await Promise.all(
    talks.map(async ({ talk, passages }) => {
      const said = await saidIn(talk);
      const isMarked = (passage: number) => {
        const [, text] = said[passage];
        return mark(text.split(" ")).size > 0;
      };
      return { talk, passages: passages.filter(isMarked) };
    }),
  );

  return kept.filter(({ passages }) => passages.length > 0);
}

function mostFirst(talks: FoundTalk[]): FoundTalk[] {
  return [...talks].sort((a, b) => b.passages.length - a.passages.length);
}

/**
 * The passages that say the question word for word or, when there are none, the
 * passages that hold all its words.
 */
export async function find(question: string, table: SearchTable): Promise<Found> {
  const asked = rootsIn(question);
  const telling = asked.filter(
    (root) => root.length >= SHARD_LETTERS && !table.common.includes(root),
  );
  if (telling.length === 0) return { talks: [], mark: anyOf(new Set()), tooPlain: true };

  const found = await Promise.all(telling.map(lookUp));
  const [first, ...others] = found.map(({ passages }) => passages);
  const together = [...first].filter((number) => others.every((passages) => passages.has(number)));
  const talks = byTalk(together, table.talks);

  if (asked.length > 1) {
    const mark = phraseOf(question);
    const exact = await keepMarked(talks, mark);
    if (exact.length > 0) return { talks: mostFirst(exact), mark };
  }

  const words = new Set(found.flatMap(({ words }) => words));
  return { talks: mostFirst(talks), mark: anyOf(words) };
}
