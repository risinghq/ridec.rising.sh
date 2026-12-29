import records from "./groups.json";
import { talkById, year, type Talk } from "./talks";

export type Kind = "investigación" | "estudiantes" | "divulgación";

/** A science group of Peru, as it described itself. */
export type Group = {
  /** The address of its page. */
  slug: string;
  /** What people call it. */
  name: string;
  fullName?: string;
  kind: Kind;
  /** The initials. `universityNames` has the names. */
  university?: string;
  faculty?: string;
  city?: string;
  subjects: string[];
  /** One sentence. */
  about: string;
  does: string[];
  /** The year it began. */
  since?: string;
  people: Member[];
  /** How someone new gets in. */
  join?: string;
  looksFor?: string;
  channels: Channel[];
  /** The YouTube video ID of its interview. */
  talk?: string;
  /** When the group said all this: a year, or a year and a month. */
  asOf?: string;
  checkedBy: "entrevista" | "grupo" | "evento";
};

export type Member = {
  name: string;
  role?: string;
};

export type Channel = {
  name: string;
  url: string;
};

type Section = {
  kind: Kind;
  title: string;
  /** What one of these groups is. */
  one: string;
};

export const groups = records as Group[];

/** The groups that have it show under any subject. */
export const EVERY_SUBJECT = "todas las ciencias";

export const sections: Section[] = [
  { kind: "investigación", title: "Investigan", one: "Grupo de investigación" },
  { kind: "estudiantes", title: "Estudian juntos", one: "Grupo de estudiantes" },
  { kind: "divulgación", title: "Acercan la ciencia", one: "Grupo de divulgación" },
];

const universityNames: Record<string, string> = {
  PUCP: "Pontificia Universidad Católica del Perú",
  UNFV: "Universidad Nacional Federico Villarreal",
  UNI: "Universidad Nacional de Ingeniería",
  UNMSM: "Universidad Nacional Mayor de San Marcos",
  UNT: "Universidad Nacional de Trujillo",
  UTEC: "Universidad de Ingeniería y Tecnología",
};

export const universities = different(groups.map((group) => group.university));

export const cities = different(groups.map((group) => group.city));

export const subjects = different(groups.flatMap((group) => group.subjects));

function different(values: (string | undefined)[]): string[] {
  const present = values.filter((value) => value !== undefined);
  return [...new Set(present)].toSorted((a, b) => a.localeCompare(b, "es"));
}

export function groupUrl(group: Group): string {
  return `/grupos/${group.slug}/`;
}

export function correctionUrl(group: Group): string {
  return `${groupUrl(group)}corregir/`;
}

export function groupBySlug(slug: string): Group {
  const group = groups.find((candidate) => candidate.slug === slug);
  if (!group) throw new Error(`The group ${slug} is not in groups.json`);
  return group;
}

/** The group a talk interviews. */
export function groupIn(talk: Talk): Group | undefined {
  return groups.find((group) => group.talk === talk.id);
}

export function groupsOfPerson(name: string): Group[] {
  return groups.filter((group) => group.people.some((member) => member.name === name));
}

export function interviewOf(group: Group): Talk | undefined {
  return group.talk ? talkById(group.talk) : undefined;
}

export function sectionOf(group: Group): Section {
  return sections.find((section) => section.kind === group.kind)!;
}

export function universityName(initials: string): string {
  return universityNames[initials] ?? initials;
}

/** Where the facts of its page come from and how old they are. */
export function sourceOf(group: Group): string {
  const interview = interviewOf(group);
  const when = group.asOf && `de ${monthOf(group.asOf)}`;

  if (group.checkedBy === "grupo")
    return `Lo escribió el grupo${when ? `, en datos ${when}` : ""}.`;
  if (group.checkedBy === "evento") return `Según su charla ${when ?? "en un evento de RIdeC"}.`;
  return `Según la entrevista ${when ?? (interview ? year(interview) : "con RIdeC")}.`;
}

/** "2020-10" is "octubre de 2020", and "2023" stays. */
function monthOf(date: string): string {
  if (!date.includes("-")) return date;

  return new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}-01`));
}
