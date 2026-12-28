import chapters from "./chapters.json";
import { startOf, type Talk } from "./talks";

export type Chapter = {
  /** The second of the transcript's paragraph that opens it. */
  second: number;
  title: string;
};

const all: Record<string, Chapter[]> = chapters;

/** In order, from the start of the talk. Short talks have none. */
export function chaptersOf(talk: Talk): Chapter[] {
  const start = startOf(talk);
  const marks = all[talk.id] ?? [];

  return marks
    .filter((_, number) => (marks[number + 1]?.second ?? Infinity) > start)
    .map((mark) => ({ ...mark, second: Math.max(mark.second, start) }));
}
