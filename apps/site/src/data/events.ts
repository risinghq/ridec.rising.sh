import type { ImageMetadata } from "astro";
import records from "./events.json";
import type { Channel, Group } from "./groups";

/** Something RIdeC did in person. */
export type Event = {
  /** The address of its page, and the folder of its photos. */
  slug: string;
  name: string;
  date: string;
  /** Only when it took more than a day. */
  endDate?: string;
  place: string;
  /** The initials, as in the groups. */
  university?: string;
  city?: string;
  about: string;
  /** The slugs of the groups that took part. */
  groups: string[];
  sessions: Session[];
  /** Who brought posters. */
  posters: Channel[];
  recapUrl?: string;
  /** The first one opens its page. An event can have none. */
  photos: Photo[];
  /** The YouTube video IDs of talks on the same subjects. */
  related: string[];
};

export type Session = {
  date: string;
  title: string;
  speaker: string;
};

export type Photo = {
  /** The file in `src/photos/<event>/`, without `.jpg`. */
  name: string;
  alt: string;
  caption: string;
  by?: string;
};

type Day = {
  date: string;
  sessions: Session[];
};

const files = import.meta.glob<ImageMetadata>("../photos/*/*.jpg", {
  eager: true,
  import: "default",
});

export const events = (records as Event[]).toSorted((a, b) => b.date.localeCompare(a.date));

export function eventUrl(event: Event): string {
  return `/eventos/${event.slug}/`;
}

export function eventsOf(group: Group): Event[] {
  return events.filter((event) => event.groups.includes(group.slug));
}

export function fileOf(event: Event, photo: Photo): ImageMetadata {
  const path = `../photos/${event.slug}/${photo.name}.jpg`;
  const file = files[path];
  if (!file) throw new Error(`${path} does not exist`);
  return file;
}

export function daysOf(event: Event): Day[] {
  const byDate = Map.groupBy(event.sessions, (session) => session.date);
  return [...byDate].map(([date, sessions]) => ({ date, sessions }));
}

/** "28 y 29 de setiembre de 2026", or "25 de mayo de 2024". */
export function datesOf({ date, endDate }: Event): string {
  const whole = formatted(date, { day: "numeric", month: "long", year: "numeric" });
  if (!endDate) return whole;

  const last = formatted(endDate, { day: "numeric", month: "long", year: "numeric" });
  const sameMonth = date.slice(0, 7) === endDate.slice(0, 7);
  return sameMonth ? `${Number(date.slice(8))} y ${last}` : `${whole} al ${last}`;
}

/** "Lunes 28" */
export function dayName(date: string): string {
  const name = formatted(date, { weekday: "long" });
  return `${name[0].toUpperCase()}${name.slice(1)} ${Number(date.slice(8))}`;
}

export function placeOf({ place, university }: Event): string {
  return [place, university].filter(Boolean).join(", ");
}

function formatted(date: string, parts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("es-PE", { ...parts, timeZone: "UTC" }).format(new Date(date));
}

/** The day and the month apart, for an event without photos. */
export function dateParts({ date }: Event): { day: string; month: string } {
  return {
    day: String(Number(date.slice(8))),
    month: formatted(date, { month: "long" }),
  };
}
