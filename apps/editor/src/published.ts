/** What the editor hands to the site. The site writes it to files and builds from them. */

export type TalkRecord = {
  id: string;
  slug: string;
  series: string;
  title: string;
  about?: string;
  speaker?: string;
  heldIn?: number;
  published: string;
  seconds: number;
  startsAt?: number;
  breaks?: { from: number; to: number }[];
};

export type PersonRecord = {
  slug: string;
  name: string;
  field: string;
  about?: string;
};

export type PlaylistRecord = {
  id: string;
  name: string;
  about: string;
  /** YouTube video IDs, in order. */
  talks: string[];
};

/** The lines above the text of an article. */
export type ArticleMatter = {
  title: string;
  author: string;
  date: string;
  subject: string;
  fromTalk?: { talk: string; summary: string; cover: string; coverAlt: string };
  related?: string[];
};

export type Picture = {
  /** Its file in the site. It changes when the picture does. */
  name: string;
  /** Its address in the editor. */
  url: string;
};

export type Published = {
  talks: TalkRecord[];
  people: PersonRecord[];
  playlists: PlaylistRecord[];
  articles: { slug: string; markdown: string }[];
  pictures: Picture[];
  /** What stays out of the site, and why, in Spanish. */
  problems: string[];
};
