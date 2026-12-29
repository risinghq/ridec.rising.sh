/** What the editor hands to the site. The site writes it to files and builds from them. */
import type { Event } from "../../site/src/data/events";
import type { Group } from "../../site/src/data/groups";

export type { Event, Photo, Session } from "../../site/src/data/events";
export type { Channel, Group, Member } from "../../site/src/data/groups";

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
  groups: Group[];
  events: Event[];
  /** Of the events. Each name starts with the folder of its event. */
  photos: Picture[];
  articles: { slug: string; markdown: string }[];
  /** Of the articles. */
  pictures: Picture[];
  /** What stays out of the site, and why, in Spanish. */
  problems: string[];
  /** Groups that said what they look for over a year ago, or nobody knows when. It stays out too. */
  toConfirm: string[];
};
