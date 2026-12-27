import { rootsIn, SHARD_LETTERS, type SearchTable, type SpokenTalk, type WordShard } from "./words";

export type FoundTalk = {
  talk: SpokenTalk;
  /** The passages of the talk that hold every word. */
  passages: number[];
};

export type Found = {
  /** The roots that were found, to mark them in the text. */
  words: Set<string>;
  talks: FoundTalk[];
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

export function textsOf(talk: SpokenTalk): Promise<string[]> {
  return load<string[]>(talk.said);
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

/** The talks that hold every word of the question in one passage, most passages first. */
export async function find(question: string, table: SearchTable): Promise<Found> {
  const roots = rootsIn(question).filter(
    (root) => root.length >= SHARD_LETTERS && !table.common.includes(root),
  );
  if (roots.length === 0) return { words: new Set(), talks: [], tooPlain: true };

  const found = await Promise.all(roots.map(lookUp));
  const [first, ...others] = found.map(({ passages }) => passages);
  const together = [...first].filter((number) => others.every((passages) => passages.has(number)));

  const talks: FoundTalk[] = [];
  let before = 0;

  for (const talk of table.talks) {
    const after = before + talk.starts.length;
    const passages = together
      .filter((number) => number >= before && number < after)
      .map((number) => number - before)
      .sort((a, b) => a - b);

    if (passages.length > 0) talks.push({ talk, passages });
    before = after;
  }

  talks.sort((a, b) => b.passages.length - a.passages.length);
  return { words: new Set(found.flatMap(({ words }) => words)), talks };
}
