import lists from "./playlists.json";
import { talkById, talks, type Talk } from "./talks";

export type Playlist = {
  id: string;
  name: string;
  about: string;
  talks: Talk[];
};

/** Every talk is in one playlist, from the most open talk to the most specialised. */
export const playlists: Playlist[] = lists.map((playlist) => ({
  ...playlist,
  talks: playlist.talks.map(talkById),
}));

/** All the talks, one playlist after the other. */
export const route: Talk[] = playlists.flatMap((playlist) => playlist.talks);

if (new Set(route).size !== talks.length || route.length !== talks.length) {
  throw new Error("Each talk must be in exactly one playlist");
}

export function playlistOf(talk: Talk): Playlist {
  return playlists.find((playlist) => playlist.talks.includes(talk))!;
}
