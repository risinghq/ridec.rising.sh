import { newestFirst, type Article } from "./articles";
import records from "./people.json";
import { playlists, route, type Playlist } from "./playlists";
import { speakersOf, type Talk } from "./talks";

/** Someone who gave a talk or wrote an article. */
export type Person = {
  /** The address of their page. */
  slug: string;
  /** As the talks and the articles write it. */
  name: string;
  /** What they talk about, in a few words. */
  field: string;
  /** From the introduction and the poster of their talk, so it is as old as the talk. */
  about?: string;
};

export type Circle = {
  playlist: Playlist;
  people: Person[];
};

export const people: Person[] = records;

export const speakers = people.filter((person) => talksBy(person).length > 0);

export const writers = people.filter((person) => talksBy(person).length === 0);

export function personUrl(person: Person): string {
  return `/personas/${person.slug}/`;
}

/** Groups also sign articles. They have no page. */
export function personNamed(name: string): Person | undefined {
  return people.find((person) => person.name === name);
}

export function speakersIn(talk: Talk): Person[] {
  return speakersOf(talk).map((name) => {
    const person = personNamed(name);
    if (!person) throw new Error(`${name} is not in people.json`);
    return person;
  });
}

export function talksBy(person: Person): Talk[] {
  return route.filter((talk) => speakersIn(talk).includes(person));
}

/** The articles they wrote, and the ones that retell their talks. */
export async function articlesOf(person: Person): Promise<Article[]> {
  const articles = await newestFirst();
  const talkIds = talksBy(person).map((talk) => talk.id);

  return articles.filter(
    ({ data }) =>
      data.author === person.name || (data.fromTalk && talkIds.includes(data.fromTalk.talk)),
  );
}

/** Everyone who gave a talk, under the playlist of their first one. */
export function speakersByPlaylist(): Circle[] {
  const byFirstTalk = Map.groupBy(speakers, (person) => talksBy(person)[0]);

  return playlists
    .map((playlist) => ({
      playlist,
      people: playlist.talks.flatMap((talk) => byFirstTalk.get(talk) ?? []),
    }))
    .filter((circle) => circle.people.length > 0);
}

/** Who they are, for search engines and shared links. */
export function introductionOf({ name, field, about }: Person): string {
  return `${name}. ${field}. ${about ?? "En la Red Interuniversitaria de Ciencias."}`;
}
