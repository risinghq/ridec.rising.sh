import { cardAddress } from "../cards/cards";
import { articleUrl, summaryOf, type Article } from "./articles";
import { chaptersOf } from "./chapters";
import { personNamed, personUrl, speakersIn, type Person } from "./people";
import { posterOf } from "./posters";
import { channels, fullAddress, site } from "./site";
import { aboutOf, talkUrl, type Talk } from "./talks";

/** A fact about a page in the words of schema.org, which search engines read. */
export type Thing = { "@type": string; [property: string]: unknown };

type Step = { name: string; path: string };

const ORGANIZATION_ID = fullAddress("/#ridec");

const publisher = { "@id": ORGANIZATION_ID };

export const organization: Thing = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: site.name,
  alternateName: site.fullName,
  url: fullAddress("/"),
  logo: fullAddress("/icono.png"),
  sameAs: channels.map(({ url }) => url),
};

export const website: Thing = {
  "@type": "WebSite",
  name: site.name,
  alternateName: site.fullName,
  url: fullAddress("/"),
  inLanguage: "es-PE",
  publisher,
};

/** The way from the home page to a page. */
export function trail(...steps: Step[]): Thing {
  const all = [{ name: site.name, path: "/" }, ...steps];

  return {
    "@type": "BreadcrumbList",
    itemListElement: all.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: fullAddress(path),
    })),
  };
}

/** Each chapter can show under the video in the results, with a link to its second. */
function clipsOf(talk: Talk): Thing[] {
  const chapters = chaptersOf(talk);

  return chapters.map(({ second, title }, index) => ({
    "@type": "Clip",
    name: title,
    startOffset: second,
    endOffset: chapters[index + 1]?.second ?? talk.seconds,
    url: `${fullAddress(talkUrl(talk))}?t=${second}`,
  }));
}

function personThing(person: Person): Thing {
  const url = fullAddress(personUrl(person));

  return {
    "@type": "Person",
    "@id": `${url}#persona`,
    name: person.name,
    url,
    ...(person.about && { description: person.about }),
    knowsAbout: person.field,
  };
}

export function profileOf(person: Person): Thing {
  return {
    "@type": "ProfilePage",
    url: fullAddress(personUrl(person)),
    inLanguage: "es",
    mainEntity: personThing(person),
  };
}

export function videoOf(talk: Talk): Thing {
  const clips = clipsOf(talk);
  const speakers = speakersIn(talk).map(personThing);

  return {
    "@type": "VideoObject",
    name: talk.title,
    description: aboutOf(talk),
    thumbnailUrl: fullAddress(posterOf(talk).src),
    uploadDate: `${talk.published}T00:00:00-05:00`,
    duration: `PT${talk.seconds}S`,
    embedUrl: `https://www.youtube.com/embed/${talk.id}`,
    url: fullAddress(talkUrl(talk)),
    inLanguage: "es",
    publisher,
    ...(speakers.length > 0 && { contributor: speakers }),
    ...(clips.length > 0 && { hasPart: clips }),
  };
}

function authorOf({ data: { author } }: Article): Thing | typeof publisher {
  if (author === site.name) return publisher;

  const person = personNamed(author);
  return person ? personThing(person) : { "@type": "Organization", name: author };
}

export function readingOf(article: Article): Thing {
  const path = articleUrl(article);

  return {
    "@type": "Article",
    headline: article.data.title,
    description: summaryOf(article),
    image: fullAddress(cardAddress(path)),
    datePublished: article.data.date.toISOString(),
    author: authorOf(article),
    articleSection: article.data.subject,
    mainEntityOfPage: fullAddress(path),
    inLanguage: "es",
    publisher,
  };
}
