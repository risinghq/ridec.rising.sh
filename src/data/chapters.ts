import chapters from "./chapters.json";
import type { Talk } from "./talks";

export type Chapter = {
  /** The second of the transcript's paragraph that opens it. */
  second: number;
  title: string;
};

const all: Record<string, Chapter[]> = chapters;

/** In order. Short talks have none. */
export function chaptersOf(talk: Talk): Chapter[] {
  return all[talk.id] ?? [];
}
