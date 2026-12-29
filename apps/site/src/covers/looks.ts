import { playlistOf, playlists } from "../data/playlists";
import type { Talk } from "../data/talks";

export const LIGHT = "#dfe2ec";
const ORANGE = "#f25500";
const INK = "#16161f";

/** The colours of a cover: two grounds that meet at the seam, and what is on them. */
export type Look = {
  above: string;
  below: string;
  /** The orbit. It stands out on both grounds. */
  line: string;
  /** What is written on the colour of the orbit. */
  onLine: string;
  /** Letters have more need of contrast than the orbit. */
  textAbove: string;
  textBelow: string;
};

const dark = { line: INK, onLine: LIGHT };
const light = { line: LIGHT, onLine: INK };

const looks: Look[] = [
  { above: LIGHT, below: ORANGE, ...dark, textAbove: INK, textBelow: INK },
  { above: INK, below: ORANGE, ...light, textAbove: LIGHT, textBelow: INK },
  { above: ORANGE, below: LIGHT, ...dark, textAbove: INK, textBelow: INK },
  { above: ORANGE, below: INK, ...light, textAbove: INK, textBelow: LIGHT },
];

export const siteLook = looks[0];

/** The talks of a list share their colours, and the next list has others. */
export function lookOf(talk: Talk): Look {
  return looks[playlists.indexOf(playlistOf(talk)) % looks.length];
}
