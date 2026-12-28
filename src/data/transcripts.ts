import type { Talk } from "./talks";

export type Passage = {
  second: number;
  /** Who speaks. Empty when the recording does not make it certain. */
  name: string;
  text: string;
};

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
      const [second, name, text] = line.split("\t");
      return { second: Number(second), name, text };
    });
}

/** The people who speak in a talk, from the one who says the most. */
export function voicesOf(talk: Talk): string[] {
  const said = new Map<string, number>();
  for (const { name, text } of passagesOf(talk)) {
    if (name) said.set(name, (said.get(name) ?? 0) + text.length);
  }

  return [...said].sort(([, a], [, b]) => b - a).map(([name]) => name);
}
