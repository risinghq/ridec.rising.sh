import type { ImageMetadata } from "astro";
import type { Group } from "./groups";
import { talkById, type Talk } from "./talks";
import { passagesOf } from "./transcripts";

/**
 * What a group has in the drawing of Peru. A group that is new in the editor has
 * none until someone models its thing in `scene`.
 */
export type Place = {
  /** What it studies, in a few words that need no explanation. */
  line: string;
  /** What its picture shows, for someone who cannot see it. */
  shows: string;
  picture: ImageMetadata;
};

/** A sentence somebody of the group said in its interview. */
export type Voice = {
  talk: Talk;
  second: number;
  name: string;
  words: string;
};

type Entry = Omit<Place, "picture"> & {
  /** Only a sentence that says the same alone as in the interview. */
  said?: {
    talk: string;
    /** The second of the passage that holds the words. */
    second: number;
    /** Exactly as they are in the transcript. */
    words: string;
  };
};

const entries: Record<string, Entry> = {
  "altas-energias-pucp": {
    line: "Neutrinos, que atraviesan la Tierra entera",
    shows: "Un detector de partículas bajo tierra, con las huellas de un choque en el centro.",
    said: {
      talk: "bTp754I-RvM",
      second: 1103,
      words:
        "¿Por qué el neutrino tiene una masa tan pequeña, pero tan pequeña comparada al resto?",
    },
  },
  "altas-energias-uni": {
    line: "Muros antiguos, estudiados sin excavar",
    shows: "Dos muros antiguos de adobe y una vasija, enterrados.",
    said: {
      talk: "dT7VAy--mM4",
      second: 2924,
      words: "Perú tiene un potencial enorme, que así nomás pocos países del mundo lo tienen",
    },
  },
  "astronomia-trujillo": {
    line: "Telescopios en la plaza, para que cualquiera mire",
    shows: "Tres telescopios apuntan al cielo desde la ladera de un cerro.",
    said: {
      talk: "ZADsj38BPEQ",
      second: 430,
      words: "a cualquiera le interesaba, le decía, oye, ven, mira",
    },
  },
  bioutec: {
    line: "Biología sintética hecha por estudiantes",
    shows: "Una mesa con tres cultivos de colores y un modelo de ADN.",
    said: {
      talk: "n_ol2JjAoAY",
      second: 801,
      words:
        "Son materiales muy simples, sencillos, baratos, que cualquiera puede replicar en sus casas.",
    },
  },
  "ciencia-en-tu-comunidad": {
    line: "Talleres de ciencia gratis para niñas y niños",
    shows: "Un taller con banderines y una molécula de agua sobre una mesa redonda.",
    said: {
      talk: "7Mbca2S5dMY",
      second: 232,
      words:
        "pedían ayuda para que sus niños puedan aprender algo de química, algo de física o matemática",
    },
  },
  "cientificos-pe": {
    line: "Un mapa de la comunidad científica peruana",
    shows: "Un mapa del Perú con ciudades unidas por líneas.",
  },
  "computacion-utec": {
    line: "Ondas gravitacionales, predichas por computadora",
    shows: "Dos agujeros negros giran uno alrededor del otro y dejan ondas en espiral.",
    said: {
      talk: "ch9yO61rMVg",
      second: 847,
      words: "la detección de ondas gravitacionales es algo que ha captado el interés reciente",
    },
  },
  "fisica-teorica-uni": {
    line: "La física que no está en los cursos",
    shows: "Una pizarra con la ecuación de Dirac y un cono de luz, frente a tres bancos.",
  },
  "gem-uni": {
    line: "Matemática abierta a todo el mundo",
    shows: "Una pizarra con el triángulo de Sierpinski, frente a tres sillas.",
    said: {
      talk: "JU2bj8Ew6c4",
      second: 259,
      words: "una cosa es gustar y otra cosa es conocer",
    },
  },
  "gica-pucp": {
    line: "Una nariz electrónica que reconoce el pisco adulterado",
    shows: "Una botella de pisco, una copa y la nariz electrónica que la huele.",
    said: {
      talk: "0kzZRTczXCc",
      second: 1974,
      words: "el pisco es la bebida nacional, pero que muchas veces se adultera",
    },
  },
  "giqcnmit-unmsm": {
    line: "Plásticos con cobre que matan bacterias",
    shows: "Láminas de plástico color cobre junto a cuatro tubos de ensayo.",
    said: {
      talk: "c9V7qw7Djfo",
      second: 3463,
      words: "el cobre, en diferentes concentraciones, tiene diferentes propiedades y capacidades",
    },
  },
  gmcan: {
    line: "Materiales diminutos, estudiados por computadora",
    shows: "El modelo de un nanotubo, hecho de esferas unidas en hexágonos.",
  },
  "instrumentacion-unmsm": {
    line: "La radiactividad natural de los suelos",
    shows: "Una sonda cuelga de un trípode dentro de un pozo en el suelo.",
    said: {
      talk: "prH_b15IG2M",
      second: 892,
      words: "medir la radiactividad natural terrestre en varios lugares del Perú",
    },
  },
  "journal-club-unfv": {
    line: "Leer un artículo científico, parte por parte",
    shows: "Un microscopio frente a la página ampliada de un artículo, con líneas marcadas.",
    said: {
      talk: "-vsP77iuryg",
      second: 690,
      words: "un artículo científico es el trabajo final de mucho tiempo de investigación",
    },
  },
  "journal-club-unmsm": {
    line: "Artículos científicos, leídos entre todos",
    shows: "Una mesa llena de artículos bajo una lámpara, con tres bancos.",
    said: {
      talk: "pCsC0-7DNUs",
      second: 3129,
      words: "quien va a elegir realmente qué artículo quieres discutir eres tú",
    },
  },
  "journal-club-unt": {
    line: "De la ecología a las vacunas, en artículos recientes",
    shows: "Una mesa con artículos, una planta y el modelo de un molino de viento.",
    said: {
      talk: "DspIy1DNJHM",
      second: 729,
      words:
        "los artículos que son discutidos dentro de Journal no tienen una antigüedad mayor a cinco años",
    },
  },
  "los-caminos-de-feynman": {
    line: "Cómo llegaron al doctorado los físicos peruanos",
    shows: "Un poste con cuatro flechas que señalan caminos distintos, frente al mar.",
    said: {
      talk: "iY0PXBkVGFw",
      second: 2959,
      words: "así fue como él llegó finalmente a trabajar en ese campo",
    },
  },
  "macroalgas-del-peru": {
    line: "Las algas del mar peruano",
    shows: "Algas verdes, rojas y pardas crecen en la pendiente del fondo del mar.",
    said: {
      talk: "BObWXhFlDds",
      second: 2279,
      words: "cuánto puede afectar que desaparezcan estas algas",
    },
  },
  "matematicas-y-vida": {
    line: "Cómo se propaga una enfermedad",
    shows: "Las curvas de una epidemia en una pizarra, detrás de una computadora.",
  },
  "proyecto-wanka": {
    line: "Equipos que viajan en globos de la NASA",
    shows: "Un globo estratosférico lleva una caja con equipos y paneles solares.",
    said: {
      talk: "tncNkrwCGiY",
      second: 311,
      words:
        "la función del Wanka es recopilar datos respecto a los niveles de aerosoles en la estratosfera",
    },
  },
  "space-unmsm": {
    line: "Viernes de astronomía para todo el mundo",
    shows: "Una pantalla al aire libre muestra un planeta con anillos, frente a cuatro sillas.",
  },
};

const pictures = import.meta.glob<ImageMetadata>("../peru/groups/*.webp", {
  import: "default",
  eager: true,
});

export function placeInPeru(group: Group): Place | undefined {
  const entry = entries[group.slug];
  if (!entry) return undefined;

  const picture = pictures[`../peru/groups/${group.slug}.webp`];
  if (!picture) throw new Error(`${group.slug} has no picture. Run "bun run pictures".`);

  return { line: entry.line, shows: entry.shows, picture };
}

/** None when the group changed its interview in the editor. */
export function voiceOf(group: Group): Voice | undefined {
  const said = entries[group.slug]?.said;
  if (!said || said.talk !== group.talk) return undefined;

  const talk = talkById(said.talk);
  const passage = passagesOf(talk).find(({ second }) => second === said.second);
  if (!passage?.name || !passage.text.includes(said.words))
    throw new Error(`Nobody says "${said.words}" at ${said.second} in ${said.talk}`);

  const words = said.words[0].toUpperCase() + said.words.slice(1);
  return { talk, second: said.second, name: passage.name, words };
}
