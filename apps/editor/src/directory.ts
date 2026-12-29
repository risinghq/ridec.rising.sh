/** Collects the science groups and the events they took part in. */
import { pictureOf } from "./article";
import { addressOf, entriesOf, filled, referenced, type Media } from "./entries";
import { isFresh } from "./freshness";
import type { Channel, Event, Group, Member, Photo, Picture, Session } from "./published";

type GroupEntry = {
  name: string;
  full_name?: string;
  kind: Group["kind"];
  university?: string;
  faculty?: string;
  city?: string;
  subjects?: string[];
  about: string;
  does?: { line: string }[];
  since?: string;
  people?: Member[];
  how_to_join?: string;
  looks_for?: string;
  channels?: Channel[];
  as_of?: string;
  checked_by: Group["checkedBy"];
};

type EventEntry = {
  name: string;
  date: string;
  end_date?: string;
  place: string;
  university?: string;
  city?: string;
  about: string;
  sessions?: Session[];
  posters?: Channel[];
  recap_url?: string;
  photos?: { image?: Media; alt: string; caption: string; by?: string }[];
};

type TalkEntry = { youtube_id: string };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function collectGroups(
  shownTalks: Set<string>,
  toConfirm: string[],
): Promise<Group[]> {
  const entries = await entriesOf<GroupEntry>("groups");
  const groups = await Promise.all(
    entries.map(async ({ id, data }) => {
      const [talk] = await talksIn("groups", id, "talk", shownTalks);
      const fresh = isFresh(data.as_of);
      if (data.looks_for && !fresh) toConfirm.push(data.name);

      return filled<Group>({
        slug: id,
        name: data.name,
        fullName: data.full_name,
        kind: data.kind,
        university: data.university,
        faculty: data.faculty,
        city: data.city,
        subjects: data.subjects ?? [],
        about: data.about,
        does: (data.does ?? []).map(({ line }) => line),
        since: data.since,
        people: (data.people ?? []).map(({ name, role }) => filled({ name, role })),
        join: data.how_to_join,
        looksFor: fresh ? data.looks_for : undefined,
        channels: channelsIn(data.channels),
        talk,
        asOf: data.as_of,
        checkedBy: data.checked_by,
      });
    }),
  );

  return groups.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function collectEvents(
  shownTalks: Set<string>,
  shownGroups: Set<string>,
  problems: string[],
): Promise<{ events: Event[]; photos: Picture[] }> {
  const entries = await entriesOf<EventEntry>("events");
  const pictures: Picture[] = [];

  const events = await Promise.all(
    entries.map(async ({ id, data }) => {
      const tookPart = await referenced<GroupEntry>("events", id, "took_part");
      const related = await talksIn("events", id, "related", shownTalks);
      const { photos, files } = photosOf(id, data, problems);
      pictures.push(...files);

      return filled<Event>({
        slug: id,
        name: data.name,
        date: data.date,
        endDate: data.end_date,
        place: data.place,
        university: data.university,
        city: data.city,
        about: data.about,
        groups: tookPart.map((group) => group.id).filter((slug) => shownGroups.has(slug)),
        sessions: sessionsIn(data, problems),
        posters: channelsIn(data.posters),
        recapUrl: data.recap_url,
        photos,
        related,
      });
    }),
  );

  return { events: events.sort((a, b) => b.date.localeCompare(a.date)), photos: pictures };
}

/** The site keeps the photos of an event in its own folder, always as JPEG. */
function photosOf(slug: string, { name, photos }: EventEntry, problems: string[]) {
  const shown: Photo[] = [];
  const files: Picture[] = [];

  for (const { image, alt, caption, by } of photos ?? []) {
    const address = addressOf(image);
    if (!address) {
      problems.push(`En el evento «${name}», la foto «${caption}» no tiene imagen.`);
      continue;
    }

    const [photo] = pictureOf("foto", address).name.split(".");
    shown.push(filled({ name: photo, alt, caption, by }));
    files.push({ name: `${slug}/${photo}.jpg`, url: address });
  }

  return { photos: shown, files };
}

/** The editor does not check the fields inside a list, and a wrong day breaks the page. */
function sessionsIn({ name, sessions }: EventEntry, problems: string[]): Session[] {
  return (sessions ?? []).flatMap(({ date, title, speaker }) => {
    if (DAY.test(date) && !Number.isNaN(Date.parse(date))) return [{ date, title, speaker }];

    problems.push(`En el evento «${name}», el día de «${title}» debe ser como 2026-12-31.`);
    return [];
  });
}

function channelsIn(channels: Channel[] | undefined): Channel[] {
  return (channels ?? []).map(({ name, url }) => ({ name, url }));
}

async function talksIn(collection: string, id: string, field: string, shown: Set<string>) {
  const talks = await referenced<TalkEntry>(collection, id, field);

  return talks.map((talk) => talk.data.youtube_id).filter((talk) => shown.has(talk));
}
