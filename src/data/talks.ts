import recordings from "./talks.json";

export type Talk = {
  /** The YouTube video ID. */
  id: string;
  /** The address of its page. It stays the same when the title changes. */
  slug: string;
  series: string;
  title: string;
  /** Only when RIdeC published what the talk is about. */
  about?: string;
  speaker?: string;
  /** Only when the recording or its description gives the year. */
  heldIn?: number;
  published: string;
  /** The length of the whole recording. */
  seconds: number;
  /** The second of the welcome, when the recording opens with people waiting. */
  startsAt?: number;
  /** Long silences, such as a lost connection. The player goes past them. */
  breaks?: Break[];
};

/** In seconds of the recording. */
export type Break = {
  from: number;
  to: number;
};

export type Series = {
  id: string;
  name: string;
  about: string;
};

/** In order of upload. */
export const talks: Talk[] = recordings;

export const series: Series[] = [
  {
    id: "explorando",
    name: "Explorando Ciencias",
    about: "Especialistas cuentan en qué investigan.",
  },
  {
    id: "cienciamante",
    name: "CienciAmante",
    about: "Charlas con la Asociación En Órbita.",
  },
  {
    id: "divulgacion",
    name: "Generando Lazos: divulgación",
    about: "Entrevistas a grupos que acercan la ciencia a la gente.",
  },
  {
    id: "investigacion",
    name: "Generando Lazos: investigación",
    about: "Entrevistas a grupos de investigación del Perú.",
  },
  {
    id: "posgrado",
    name: "Posgrado y financiamiento",
    about: "Cómo postular y de dónde sale el dinero.",
  },
  {
    id: "stem",
    name: "STEM para Todos",
    about: "Cuatro días sobre biotecnología.",
  },
  {
    id: "entrevistas",
    name: "Entrevistas y foros",
    about: "Conversaciones sobre la vida en la ciencia.",
  },
];

/** RIdeC's channel does not let other sites play these. */
const onlyOnYouTube = new Set(["crsbKX06hg8"]);

export function playsHere(talk: Talk): boolean {
  return !onlyOnYouTube.has(talk.id);
}

export function talkUrl(talk: Talk): string {
  return `/charlas/${talk.slug}/`;
}

export function startOf(talk: Talk): number {
  return talk.startsAt ?? 0;
}

export function youtubeUrl(talk: Talk, second = startOf(talk)): string {
  return `https://www.youtube.com/watch?v=${talk.id}${second > 0 ? `&t=${second}s` : ""}`;
}

/** Plays the talk from a second, for a link on the talk's own page. */
export function secondUrl(talk: Talk, second: number): string {
  return playsHere(talk) ? `#ver-${second}` : youtubeUrl(talk, second);
}

export function seriesOf(talk: Talk): Series {
  return series.find((entry) => entry.id === talk.series)!;
}

export function talkById(id: string): Talk {
  const talk = talks.find((candidate) => candidate.id === id);
  if (!talk) throw new Error(`The talk ${id} is not in talks.json`);
  return talk;
}

/** Two people can give a talk together. */
export function speakersOf(talk: Talk): string[] {
  return talk.speaker?.split(" y ") ?? [];
}

export function year(talk: Talk): string {
  return talk.heldIn ? String(talk.heldIn) : `publicada en ${talk.published.slice(0, 4)}`;
}

/** Who gave the talk, in which series and when. */
export function factsOf(talk: Talk): string {
  return [talk.speaker, seriesOf(talk).name, year(talk)].filter(Boolean).join(", ");
}

/** How long the talk plays, without the waiting that the player skips. */
function playingSeconds(talk: Talk): number {
  const breaks = talk.breaks ?? [];
  const paused = breaks.reduce((sum, { from, to }) => sum + to - from, 0);
  return talk.seconds - startOf(talk) - paused;
}

export function duration(someTalks: Talk[]): string {
  const minutes = Math.round(someTalks.reduce((sum, talk) => sum + playingSeconds(talk), 0) / 60);
  return minutes < 100 ? `${minutes}\u00a0min` : `${Math.round(minutes / 60)}\u00a0horas`;
}
