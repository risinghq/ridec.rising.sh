import { getCollection, type CollectionEntry } from "astro:content";
import type { Talk } from "./talks";

export type Article = CollectionEntry<"articles">;

export type Subject = {
  name: string;
  articles: Article[];
};

const longDate = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function articleUrl(article: Article): string {
  return `/articulos/${article.id}/`;
}

export function summaryOf({ data }: Article): string {
  return (
    data.fromTalk?.summary ??
    `${data.title}. Un artículo de ${data.subject} de ${data.author}, de la Red Interuniversitaria de Ciencias.`
  );
}

export function writtenOn(article: Article): string {
  return longDate.format(article.data.date);
}

export async function newestFirst(): Promise<Article[]> {
  const articles = await getCollection("articles");
  return articles.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** The articles that retell a talk. */
export async function readings(): Promise<Article[]> {
  const articles = await newestFirst();
  return articles.filter((article) => article.data.fromTalk);
}

/** What to read about a talk: the article that retells it, then the related ones. */
export async function articlesAbout(talk: Talk): Promise<Article[]> {
  const articles = await newestFirst();
  const retelling = articles.filter((article) => article.data.fromTalk?.talk === talk.id);
  const related = articles.filter((article) => article.data.related.includes(talk.id));
  return [...retelling, ...related];
}

async function writtenByMembers(): Promise<Article[]> {
  const articles = await newestFirst();
  return articles.filter((article) => !article.data.fromTalk);
}

export async function latestArticles(count: number): Promise<Article[]> {
  const articles = await writtenByMembers();
  return articles.slice(0, count);
}

/** Subjects with the most articles first, and each one's newest article first. */
export async function articlesBySubject(): Promise<Subject[]> {
  const articles = await writtenByMembers();
  const subjects = Map.groupBy(articles, (article) => article.data.subject);

  return [...subjects]
    .map(([name, group]) => ({ name, articles: group }))
    .sort((a, b) => b.articles.length - a.articles.length);
}

/** The article below this one on the articles page. The last leads to the first. */
export async function articleAfter(article: Article): Promise<Article> {
  const subjects = await articlesBySubject();
  const all = [...(await readings()), ...subjects.flatMap((subject) => subject.articles)];
  const place = all.findIndex(({ id }) => id === article.id);
  return all[(place + 1) % all.length];
}
