/** Where a word is said: for each passage, the places it has among the words of that passage. */
export type Places = Map<number, number[]>;

/** Keeps the first number and then the distance to each next one, which is shorter to write. */
export function gapsOf(numbers: number[]): number[] {
  return numbers.map((number, at) => number - (numbers[at - 1] ?? 0));
}

export function fromGaps(gaps: number[]): number[] {
  let number = 0;
  return gaps.map((gap) => (number += gap));
}

/** Writes each passage as its gap, how many places it has, and the gaps of those places. */
export function packPlaces(places: Places): number[] {
  const passageGaps = gapsOf([...places.keys()]);
  return [...places.values()].flatMap((inPassage, at) => [
    passageGaps[at],
    inPassage.length,
    ...gapsOf(inPassage),
  ]);
}

export function unpackPlaces(packed: number[]): Places {
  const places: Places = new Map();
  let passage = 0;
  let at = 0;

  while (at < packed.length) {
    passage += packed[at];
    const first = at + 2;
    const after = first + packed[at + 1];
    places.set(passage, fromGaps(packed.slice(first, after)));
    at = after;
  }

  return places;
}
