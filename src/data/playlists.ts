import { talks, type Talk } from "./talks";

export type Playlist = {
  id: string;
  name: string;
  about: string;
  talks: Talk[];
};

/** Every talk is in one playlist, from the most open talk to the most specialised. */
const order = [
  {
    id: "universo",
    name: "El universo y la gravedad",
    about: "De los meteoritos a los primeros instantes del universo.",
    talks: [
      "jwCQwraWWEQ",
      "dwnB0r2jODo",
      "crsbKX06hg8",
      "MvGFC8CMi24",
      "QKsAed-NnPo",
      "UugrAzbHVfM",
      "7GUYT2Pi9XY",
    ],
  },
  {
    id: "materia",
    name: "De qué está hecho todo",
    about: "Radiactividad, metales diminutos y partículas.",
    talks: ["Uvj8xj_pn60", "A6MosJ88ODw", "12QD27ZqTZo", "kFyPd4YgY7g", "gxU-ta7a8Kg"],
  },
  {
    id: "energia",
    name: "Energía e inventos",
    about: "Paneles solares, hidrógeno y una nariz que huele pisco.",
    talks: [
      "8EPkieDDBRs",
      "yVbmO-Z7r58",
      "vBYldprxuy0",
      "ooFoB21hbQ8",
      "q2w9sHCY3sc",
      "qnoSsBrI8vQ",
    ],
  },
  {
    id: "naturaleza",
    name: "La naturaleza del Perú",
    about: "Mamíferos, turberas, ríos y playas.",
    talks: ["uQB3M5NukQs", "g6r2VL2zeVg", "URP_SpSCExM", "S46EQ2LSyds", "Mikq1FUFPZg"],
  },
  {
    id: "campo",
    name: "Del campo a la mesa",
    about: "Cuyes, alpacas, tomates y cultivos.",
    talks: ["RsgUZbJ8y24", "1EkGcb1thec", "XVKn6Z2FspM", "Q7VLIosF8hE", "i5fiHVTvTBM"],
  },
  {
    id: "biotecnologia",
    name: "Biotecnología y salud",
    about: "Un curso de cuatro días, y luego vacunas y fertilidad.",
    talks: [
      "9n6_ctI-5dI",
      "E1anAPv5YOQ",
      "ICMjFcV--YA",
      "dXhSsv8Uq9Y",
      "I0qmoGg6rH8",
      "A0zAEMt1Hsc",
      "qVQOj5EK2mg",
      "lz4AWLmzFA0",
    ],
  },
  {
    id: "matematica",
    name: "Matemática y computación",
    about: "De Linux y la computación cuántica a la matemática pura.",
    talks: [
      "nTwCq7L8dlg",
      "uaJB-GMw3SE",
      "hT0sZ2Fryos",
      "h5K5DSRaLz4",
      "tx1pO-A-4O0",
      "R4OH70iVZqc",
      "tWJ_92CVjHc",
    ],
  },
  {
    id: "vidas",
    name: "Vidas en la ciencia",
    about: "Cómo se llega a investigar, contado por quienes lo hacen.",
    talks: ["kK9LZrZxQV8", "Xkmx9tGWyzM", "gFlL8ntbKds", "Kfd6J-qOkgU"],
  },
  {
    id: "posgrado",
    name: "Postula y consigue fondos",
    about: "El CV, la carta y los concursos, paso a paso.",
    talks: [
      "9Eua7wyuL5A",
      "3xePTIkB5Bk",
      "vOQM_Q0dbdI",
      "HGZigCFeEIA",
      "5MG9j_UgSME",
      "PzahY0ofLoc",
      "m-Ec-GnWCKA",
      "NiN9tNUdV_U",
    ],
  },
  {
    id: "investigacion",
    name: "Grupos que investigan",
    about: "Entrevistas a grupos de investigación del Perú.",
    talks: [
      "tncNkrwCGiY",
      "BObWXhFlDds",
      "0kzZRTczXCc",
      "prH_b15IG2M",
      "ch9yO61rMVg",
      "BpXA54vSxMw",
      "c9V7qw7Djfo",
      "dT7VAy--mM4",
      "bTp754I-RvM",
    ],
  },
  {
    id: "divulgacion",
    name: "Grupos que divulgan",
    about: "Entrevistas a grupos que acercan la ciencia a la gente.",
    talks: [
      "5U-VDTHA_Sw",
      "-vsP77iuryg",
      "JU2bj8Ew6c4",
      "7Mbca2S5dMY",
      "ZADsj38BPEQ",
      "h-MFINmEUsI",
      "6Pwzec4VyQ4",
      "pCsC0-7DNUs",
      "iY0PXBkVGFw",
      "n_ol2JjAoAY",
      "DspIy1DNJHM",
      "CI8BOSS8rUE",
    ],
  },
];

function talkById(id: string): Talk {
  const talk = talks.find((candidate) => candidate.id === id);
  if (!talk) throw new Error(`A playlist names the talk ${id}, which is not in talks.json`);
  return talk;
}

export const playlists: Playlist[] = order.map((playlist) => ({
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
