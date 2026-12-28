/** What this browser remembers about each talk. Nothing leaves the device. */
export type Progress = {
  seconds: number;
  watched: boolean;
  /** When it last played, in milliseconds. */
  playedAt: number;
};

const KEY = "ridec:charlas";

/** A talk counts as watched here, since most end with minutes of goodbyes. */
const WATCHED_SHARE = 0.9;

export function readProgress(): Record<string, Progress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function saveProgress(id: string, seconds: number, length: number): void {
  const all = readProgress();
  const watched = all[id]?.watched || seconds >= length * WATCHED_SHARE;
  all[id] = { seconds: Math.floor(seconds), watched, playedAt: Date.now() };

  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Private windows may refuse storage. The video still plays.
  }
}

/** Where to resume: the start again when the talk was already near its end. */
export function resumeAt(id: string, length: number): number {
  const seconds = readProgress()[id]?.seconds ?? 0;
  return seconds < length * WATCHED_SHARE ? seconds : 0;
}

/** The unfinished talk that played last. */
export function lastUnfinished(): string | undefined {
  const [latest] = Object.entries(readProgress())
    .filter(([, talk]) => !talk.watched && talk.seconds > 0)
    .sort(([, a], [, b]) => b.playedAt - a.playedAt);

  return latest?.[0];
}

export function markWatched(): void {
  const progress = readProgress();

  for (const link of document.querySelectorAll<HTMLElement | SVGElement>("[data-talk]")) {
    link.classList.toggle("watched", Boolean(progress[link.dataset.talk ?? ""]?.watched));
  }
}
