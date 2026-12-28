import { rootsIn } from "./words";

/** A root and the number of the word it comes from. */
type Place = { root: string; word: number };

/** Picks the words of a text that answer the question, by their numbers. */
export type Marker = (said: string[]) => Set<number>;

function placesIn(said: string[]): Place[] {
  return said.flatMap((written, word) => rootsIn(written).map((root) => ({ root, word })));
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

/** Picks the words said together in this order. Each step holds the roots that fit there. */
export function phraseOf(steps: Set<string>[]): Marker {
  return (said) => {
    const places = placesIn(said);
    const phrases = places.flatMap((_, start) => {
      const phrase = places.slice(start, start + steps.length);
      return steps.every((roots, step) => roots.has(phrase[step]?.root)) ? phrase : [];
    });

    return new Set(phrases.map(({ word }) => word));
  };
}
