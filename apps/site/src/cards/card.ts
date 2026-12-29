import { seriesOf, year, type Talk } from "../data/talks";

/** A picture with the title of a page, for when people share it. */
export type Card = {
  title: string;
  /** Who made it. */
  by: string;
  /** What it is. */
  kind: string;
  /** The talk to mark on the orbit. */
  talk?: Talk;
};

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

export function talkCard(talk: Talk): Card {
  return {
    title: talk.title,
    by: talk.speaker ?? seriesOf(talk).name,
    kind: `Charla en video, ${year(talk)}`,
    talk,
  };
}
