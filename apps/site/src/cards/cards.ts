import { getCollection } from "astro:content";
import { articleUrl } from "../data/articles";
import { datesOf, events, eventUrl, placeOf, type Event } from "../data/events";
import { groups, groupUrl, interviewOf, sectionOf, type Group } from "../data/groups";
import { people, personUrl, speakers, talksBy, type Person } from "../data/people";
import { route } from "../data/playlists";
import { site } from "../data/site";
import { talkById, talks, talkUrl } from "../data/talks";
import { talkCard, type Card } from "./card";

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
    "/grupos/",
    {
      title: "Encuentra tu grupo de ciencia",
      by: `${groups.length} grupos del Perú`,
      kind: "Qué hacen, cómo se entra y por dónde escribirles",
    },
  ],
  [
    "/eventos/",
    {
      title: "Nos vemos en persona",
      by: site.fullName,
      kind: "Jornadas y encuentros en universidades del Perú",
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

function personCard(person: Person): Card {
  const [talk] = talksBy(person);

  return {
    title: person.name,
    by: person.field,
    kind: talk ? "Mira su charla en RIdeC" : "Lee sus artículos en RIdeC",
    talk,
  };
}

function groupCard(group: Group): Card {
  return {
    title: group.name,
    by: [group.university, group.city].filter(Boolean).join(", ") || "En línea",
    kind: sectionOf(group).one,
    talk: interviewOf(group),
  };
}

function eventCard(event: Event): Card {
  return { title: event.name, by: placeOf(event), kind: datesOf(event) };
}

/** The cards by the path of their page. The other pages share `share-card.jpg`. */
export async function cardsByPage(): Promise<Map<string, Card>> {
  const articles = await getCollection("articles");

  return new Map([
    ...sections,
    ...groups.map((group): [string, Card] => [groupUrl(group), groupCard(group)]),
    ...events.map((event): [string, Card] => [eventUrl(event), eventCard(event)]),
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
