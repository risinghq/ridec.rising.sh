import { getCollection } from "astro:content";
import { articleUrl } from "../data/articles";
import { people, personUrl, speakers, talksBy, type Person } from "../data/people";
import { route } from "../data/playlists";
import { site } from "../data/site";
import { seriesOf, talkById, talks, talkUrl, year, type Talk } from "../data/talks";

/** The picture people see when they share a page. */
export type Card = {
  title: string;
  /** Who made it. */
  by: string;
  /** What it is. */
  kind: string;
  /** The talk to mark on the orbit. */
  talk?: Talk;
};

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

const sections: [path: string, card: Card][] = [
  [
    "/charlas/",
    {
      title: "La ciencia, contada por quienes la hacen",
      by: `${route.length} charlas y entrevistas`,
      kind: "Del universo a los cuyes, en español",
    },
  ],
  [
    "/articulos/",
    {
      title: "Artículos de ciencia para leer con calma",
      by: site.fullName,
      kind: "Física, biología, matemática y química",
    },
  ],
  [
    "/personas/",
    {
      title: "Quién investiga qué",
      by: `${speakers.length} personas que contaron su trabajo`,
      kind: "De los agujeros negros a los cuyes",
    },
  ],
  [
    "/buscar/",
    {
      title: "¿Quién lo dijo?",
      by: "Escribe una palabra",
      kind: "Escucha el momento exacto en que se dijo",
    },
  ],
  [
    "/jopicf/",
    {
      title: "JOPICF 2026",
      by: "Jornada de Proyectos de Ingeniería y Ciencias Físicas",
      kind: "28 y 29 de setiembre, UNI",
    },
  ],
  [
    "/nosotros/",
    {
      title: "Una red de ciencia en el Perú",
      by: site.fullName,
      kind: "Quiénes somos y qué hacemos",
    },
  ],
];

function talkCard(talk: Talk): Card {
  return {
    title: talk.title,
    by: talk.speaker ?? seriesOf(talk).name,
    kind: `Charla en video, ${year(talk)}`,
    talk,
  };
}

function personCard(person: Person): Card {
  const [talk] = talksBy(person);

  return {
    title: person.name,
    by: person.field,
    kind: talk ? "Mira su charla en RIdeC" : "Lee sus artículos en RIdeC",
    talk,
  };
}

/** The cards by the path of their page. The other pages share `share-card.jpg`. */
export async function cardsByPage(): Promise<Map<string, Card>> {
  const articles = await getCollection("articles");

  return new Map([
    ...sections,
    ...people.map((person): [string, Card] => [personUrl(person), personCard(person)]),
    ...talks.map((talk): [string, Card] => [talkUrl(talk), talkCard(talk)]),
    ...articles.map((article): [string, Card] => {
      const { title, author, subject, fromTalk } = article.data;
      const talk = fromTalk && talkById(fromTalk.talk);
      return [articleUrl(article), { title, by: author, kind: `Artículo de ${subject}`, talk }];
    }),
  ]);
}

/** "/charlas/una-charla/" has its card at "/tarjetas/charlas/una-charla.jpg". */
export function cardAddress(path: string): string {
  return `/tarjetas${path.replace(/\/$/, "")}.jpg`;
}
