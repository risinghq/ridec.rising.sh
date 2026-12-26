import recordings from "./talks.json";

export type Talk = {
  /** The YouTube video ID. */
  id: string;
  series: string;
  title: string;
  speaker?: string;
  /** Only when the recording or its description gives the year. */
  heldIn?: number;
  published: string;
  seconds: number;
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

export function watchUrl(talk: Talk): string {
  return `https://www.youtube.com/watch?v=${talk.id}`;
}

export function totalHours(): number {
  const seconds = talks.reduce((sum, talk) => sum + talk.seconds, 0);
  return Math.floor(seconds / 3600);
}
