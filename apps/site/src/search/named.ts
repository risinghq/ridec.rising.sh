import { datesOf, events, eventUrl, placeOf, type Event } from "../data/events";
import { groups, groupUrl, sectionOf, universityName, type Group } from "../data/groups";
import { people, personUrl, type Person } from "../data/people";
import { rootsIn, type NamedPage } from "./words";

type Texts = (string | undefined)[];

function rootsOf(texts: Texts): string[] {
  return [...new Set(texts.flatMap((text) => rootsIn(text ?? "")))];
}

function ofGroup(group: Group): NamedPage {
  const { name, fullName, university, faculty, city, subjects } = group;
  const kind = sectionOf(group).one;
  const place = [university, city].filter(Boolean).join(", ");
  const members = group.people.map((member) => member.name);

  return {
    url: groupUrl(group),
    name,
    facts: place ? `${kind}. ${place}` : kind,
    roots: rootsOf([
      name,
      fullName,
      kind,
      university,
      university && universityName(university),
      faculty,
      city,
      ...subjects,
      ...members,
    ]),
  };
}

function ofEvent(event: Event): NamedPage {
  const speakers = event.sessions.map((session) => session.speaker);

  return {
    url: eventUrl(event),
    name: event.name,
    facts: `Evento. ${datesOf(event)}`,
    roots: rootsOf([event.name, "evento", placeOf(event), event.city, ...speakers]),
  };
}

function ofPerson(person: Person): NamedPage {
  return {
    url: personUrl(person),
    name: person.name,
    facts: person.field,
    roots: rootsOf([person.name, person.field]),
  };
}

/** The pages that the search finds by what they are, not by what someone said. */
export const namedPages: NamedPage[] = [
  ...groups.map(ofGroup),
  ...events.map(ofEvent),
  ...people.map(ofPerson),
];
