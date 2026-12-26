import { getCollection, type CollectionEntry } from "astro:content";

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

export function writtenOn(article: Article): string {
  return longDate.format(article.data.date);
}

/** Subjects with the most articles first, and each one's newest article first. */
export async function articlesBySubject(): Promise<Subject[]> {
  const articles = await getCollection("articles");
  articles.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  const subjects = Map.groupBy(articles, (article) => article.data.subject);

  return [...subjects]
    .map(([name, group]) => ({ name, articles: group }))
    .sort((a, b) => b.articles.length - a.articles.length);
}
