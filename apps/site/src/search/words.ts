/** What the page needs to know about a talk before anyone searches. */
export type SpokenTalk = {
  url: string;
  /** The folder with its text, in blocks of passages. */
  said: string;
  title: string;
  facts: string;
  /** Its place on the orbit. */
  stop: number;
  /** The second at which each passage starts. The page carries them as gaps. */
  starts: number[];
  seconds: number;
};

/** The page of a group, an event or a person, found by what it is about. */
export type NamedPage = {
  url: string;
  name: string;
  facts: string;
  /** The roots that find it, each one once. */
  roots: string[];
};

export type SearchTable = {
  talks: SpokenTalk[];
  pages: NamedPage[];
  /** Roots said so often that they tell nothing apart, except inside a phrase. */
  common: string[];
  /** The folder with the word files. */
  words: string;
  /** The first letters that have a word file. */
  starts: string[];
};

/** A passage of a talk. The name is empty when it is not certain who speaks. */
export type Said = [name: string, text: string];

/** For each root, its packed places. The passages are counted through all the talks. */
export type WordFile = Record<string, number[]>;

/** Words are kept in one file for each pair of first letters. */
export const START_LETTERS = 2;

/** The text of a talk is kept in files of this many passages. */
export const BLOCK_PASSAGES = 40;

/** A common root fills a file of its own, which only a phrase asks for. */
export function commonFile(root: string): string {
  return `comun-${root}`;
}

/** Spanish writes these pairs as one word, so "del Niño" also holds "el Niño". */
const JOINED = new Map([
  ["del", ["de", "el"]],
  ["al", ["a", "el"]],
]);

/** Lower case without accents, so that "Perú" and "peru" are the same. */
function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** One form for the singular and the plural: "luz" and "luces" are both "luc". */
function rootOf(word: string): string {
  let root = plain(word);

  if (root.length > 3) root = root.replace(/s$/, "");
  if (root.length > 3) root = root.replace(/e$/, "");
  return root.replace(/z$/, "c");
}

export function rootsIn(text: string): string[] {
  const words = plain(text).match(/[a-z0-9]+/g) ?? [];
  return words.map(rootOf).flatMap((root) => JOINED.get(root) ?? [root]);
}
