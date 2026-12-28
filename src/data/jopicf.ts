import { talkById, type Talk } from "./talks";

export type Session = {
  title: string;
  speaker: string;
};

export type Day = {
  name: string;
  date: string;
  sessions: Session[];
};

/** From the programme RIdeC and AEPIF published on 20 September 2026. */
export const days: Day[] = [
  {
    name: "Lunes 28",
    date: "2026-09-28",
    sessions: [
      {
        title:
          "Del grafeno a las nanopartículas magnéticas: nanomateriales para agua limpia, energía y sostenibilidad",
        speaker: "María Quintana Cáceda",
      },
      {
        title: "Radioactividad natural para caracterizar rocas del subsuelo: la Formación Muerto",
        speaker: "Brayan Nolasco Villacampa",
      },
      {
        title: "De la física de la luz a la innovación automotriz",
        speaker: "Merlyn Rojas",
      },
    ],
  },
  {
    name: "Martes 29",
    date: "2026-09-29",
    sessions: [
      {
        title: "Tecnologías fotovoltaicas para sistemas agrivoltaicos: cultivos bajo sombra solar",
        speaker: "Alessandro Lachira Sosa",
      },
      {
        title:
          "Objetos compactos bajo perturbación: estabilidad, órbitas y gravedad más allá de Einstein",
        speaker: "Marco Cuyubamba Espinoza",
      },
    ],
  },
];

/** The Instagram names of the groups AEPIF thanked for their posters. */
export const posterGroups = ["ieee.ras.utec", "ieee.edsoc.upc", "chasqui.ll.peru", "geft_unac"];

/** Recorded talks on the subjects of the sessions, in the order of the sessions. */
export const related: Talk[] = ["A6MosJ88ODw", "Uvj8xj_pn60", "8EPkieDDBRs", "QKsAed-NnPo"].map(
  talkById,
);

export const recapUrl = "https://www.instagram.com/ridecperu/reel/DefSTSqS67f/";
