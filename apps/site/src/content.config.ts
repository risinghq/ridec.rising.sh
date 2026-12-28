import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articles = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/articles" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      author: z.string(),
      date: z.coerce.date(),
      subject: z.enum(["física", "biología", "matemática", "química"]),
      /** Only for an article that retells a talk. */
      fromTalk: z
        .object({
          /** The YouTube video ID. */
          talk: z.string(),
          summary: z.string(),
          cover: image(),
          coverAlt: z.string(),
        })
        .optional(),
      /** YouTube video IDs of the talks to watch after it. */
      related: z.array(z.string()).default([]),
    }),
});

export const collections = { articles };
