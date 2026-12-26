export type Session = {
  starts: string;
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
        starts: "13:30",
        title:
          "Del grafeno a las nanopartículas magnéticas: nanomateriales para agua limpia, energía y sostenibilidad",
        speaker: "María Quintana Cáceda",
      },
      {
        starts: "15:00",
        title: "Radioactividad natural para caracterizar rocas del subsuelo: la Formación Muerto",
        speaker: "Brayan Nolasco Villacampa",
      },
      {
        starts: "15:35",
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
        starts: "14:30",
        title: "Tecnologías fotovoltaicas para sistemas agrivoltaicos: cultivos bajo sombra solar",
        speaker: "Alessandro Lachira Sosa",
      },
      {
        starts: "15:10",
        title:
          "Objetos compactos bajo perturbación: estabilidad, órbitas y gravedad más allá de Einstein",
        speaker: "Marco Cuyubamba Espinoza",
      },
    ],
  },
];

export const recapUrl = "https://www.instagram.com/ridecperu/reel/DefSTSqS67f/";
