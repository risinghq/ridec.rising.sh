/** What the page needs to know about a talk before anyone searches. */
export type SpokenTalk = {
  url: string;
  /** Where its text is. */
  said: string;
  title: string;
  facts: string;
  /** Its place on the orbit. */
  stop: number;
  /** The second at which each passage starts. */
  starts: number[];
  seconds: number;
  /** Only when RIdeC's channel does not let the talk play here. */
  youtube?: string;
};

export type SearchTable = {
  talks: SpokenTalk[];
  /** Roots said so often that they tell nothing apart. */
  common: string[];
};

/** A passage of a talk. The name is empty when it is not certain who speaks. */
export type Said = [name: string, text: string];

/** For each root, the passages that hold it. Each number is the gap from the one before. */
export type WordShard = Record<string, number[]>;

/** Words are kept in one file for each pair of first letters. */
export const SHARD_LETTERS = 2;

/** Lower case without accents, so that "Perú" and "peru" are the same. */
function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** One form for the singular and the plural: "luz" and "luces" are both "luc". */
export function rootOf(word: string): string {
  let root = plain(word);

  if (root.length > 3) root = root.replace(/s$/, "");
  if (root.length > 3) root = root.replace(/e$/, "");
  return root.replace(/z$/, "c");
}

export function rootsIn(text: string): string[] {
  const words = plain(text).match(/[a-z0-9]+/g) ?? [];
  return words.map(rootOf);
}
