import { expect, hear, type Heard } from "./files";
import { anyOf, phraseOf, type Marker } from "./phrase";
import { rootsIn, START_LETTERS, type SearchTable, type SpokenTalk } from "./words";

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

/** The talks that say the most first. */
function rank(numbers: number[], { talks }: SearchTable): FoundTalk[] {
  return byTalk(numbers, talks).sort((a, b) => b.passages.length - a.passages.length);
}

function inAll(words: Heard[]): number[] {
  const [first, ...others] = words;
  return [...first.places.keys()].filter((passage) =>
    others.every(({ places }) => places.has(passage)),
  );
}

/** Whether the passage says one word right after the other. */
function saysInOrder(passage: number, words: Heard[]): boolean {
  const [first, ...others] = words.map(({ places }) => new Set(places.get(passage)));
  return [...first].some((place) => others.every((places, at) => places.has(place + at + 1)));
}

/** Loads what the question will need, while it is being typed. */
export function prepare(question: string, table: SearchTable): void {
  for (const root of rootsIn(question)) expect(root, table);
}

/**
 * The passages that say the question word for word or, when there are none, the
 * passages that hold all its words.
 */
export async function find(question: string, table: SearchTable): Promise<Found> {
  const asked = rootsIn(question);
  const isTelling = (root: string) => root.length >= START_LETTERS && !table.common.includes(root);

  const telling = await Promise.all(asked.filter(isTelling).map((root) => hear(root, table)));
  if (telling.length === 0) return { talks: [], mark: anyOf(new Set()), tooPlain: true };

  const passages = inAll(telling);
  if (asked.length > 1 && passages.length > 0) {
    const words = await Promise.all(asked.map((root) => hear(root, table)));
    const exact = passages.filter((passage) => saysInOrder(passage, words));
    if (exact.length > 0) {
      return { talks: rank(exact, table), mark: phraseOf(words.map(({ roots }) => roots)) };
    }
  }

  const roots = new Set(telling.flatMap(({ roots }) => [...roots]));
  return { talks: rank(passages, table), mark: anyOf(roots) };
}
