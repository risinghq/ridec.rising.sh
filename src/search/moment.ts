import type { SpokenTalk } from "./words";

export function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** Opens the talk at a second. */
export function momentUrl(talk: SpokenTalk, second: number): string {
  return `${talk.url}#ver-${Math.floor(second)}`;
}
