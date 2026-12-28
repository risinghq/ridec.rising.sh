import { unpackPlaces, type Places } from "./packing";
import {
  BLOCK_PASSAGES,
  commonFile,
  START_LETTERS,
  type Said,
  type SearchTable,
  type SpokenTalk,
  type WordFile,
} from "./words";

/** Fewer letters than this fit too many words to guess the rest. */
const LETTERS_TO_GUESS = 3;

/** The roots that fit a word of the question, and where they are said. */
export type Heard = { roots: Set<string>; places: Places };

const loaded = new Map<string, Promise<unknown>>();

/** Fetches a file once. A failed try is forgotten, so the next one asks again. */
function load<Content>(url: string): Promise<Content> {
  const known = loaded.get(url);
  if (known) return known as Promise<Content>;

  const request = fetch(url).then((response) => {
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return response.json();
  });

  request.catch(() => loaded.delete(url));
  loaded.set(url, request);
  return request;
}

async function wordFile(root: string, table: SearchTable): Promise<WordFile> {
  if (table.common.includes(root)) return load(`${table.words}/${commonFile(root)}.json`);

  const start = root.slice(0, START_LETTERS);
  return table.starts.includes(start) ? load(`${table.words}/${start}.json`) : {};
}

function together(all: Places[]): Places {
  if (all.length === 1) return all[0];

  const joined: Places = new Map();
  for (const places of all) {
    for (const [passage, some] of places) {
      joined.set(passage, [...(joined.get(passage) ?? []), ...some]);
    }
  }
  return joined;
}

/** Looks for a root or, while it is half typed, for every root that starts so. */
export async function hear(root: string, table: SearchTable): Promise<Heard> {
  const file = await wordFile(root, table);
  const fits = (known: string) => root.length >= LETTERS_TO_GUESS && known.startsWith(root);
  const roots = Object.hasOwn(file, root) ? [root] : Object.keys(file).filter(fits);

  return {
    roots: new Set(roots),
    places: together(roots.map((known) => unpackPlaces(file[known]))),
  };
}

/** Asks for the file of a word before the word is complete. */
export function expect(root: string, table: SearchTable): void {
  if (root.length < START_LETTERS || table.common.includes(root)) return;

  // The search asks again, and it tells the visitor when that fails.
  wordFile(root, table).catch(() => {});
}

export async function saidAt(talk: SpokenTalk, passage: number): Promise<Said> {
  const number = Math.floor(passage / BLOCK_PASSAGES);
  const block = await load<Said[]>(`${talk.said}/${number}.json`);
  return block[passage % BLOCK_PASSAGES];
}
