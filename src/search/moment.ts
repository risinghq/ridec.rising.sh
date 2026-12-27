import type { SpokenTalk } from "./words";

export function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** Opens the talk at a second. */
export function momentUrl(talk: SpokenTalk, second: number): string {
  const start = Math.floor(second);
  return talk.youtube ? `${talk.youtube}&t=${start}s` : `${talk.url}#ver-${start}`;
}
