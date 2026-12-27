import { rootsIn } from "./words";

/** A root and the number of the word it comes from. */
type Place = { root: string; word: number };

/** Picks the words of a text that answer the question, by their numbers. */
export type Marker = (said: string[]) => Set<number>;

/** Spanish writes these pairs as one word, so "del Niño" also holds "el Niño". */
const JOINED: Record<string, string[]> = { del: ["de", "el"], al: ["a", "el"] };

function placesIn(said: string[]): Place[] {
  return said.flatMap((written, word) =>
    rootsIn(written)
      .flatMap((root) => JOINED[root] ?? [root])
      .map((root) => ({ root, word })),
  );
}

/** Picks every word with one of these roots. */
export function anyOf(roots: Set<string>): Marker {
  return (said) =>
    new Set(
      placesIn(said)
        .filter(({ root }) => roots.has(root))
        .map(({ word }) => word),
    );
}

/** Picks the words of the question where they are said together, in the same order. */
export function phraseOf(question: string): Marker {
  const wanted = placesIn(question.split(/\s+/)).map(({ root }) => root);

  return (said) => {
    const places = placesIn(said);
    const phrases = places.flatMap((_, start) => {
      const phrase = places.slice(start, start + wanted.length);
      return wanted.every((root, step) => phrase[step]?.root === root) ? phrase : [];
    });

    return new Set(phrases.map(({ word }) => word));
  };
}
