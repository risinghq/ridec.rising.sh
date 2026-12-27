import type { APIRoute, GetStaticPaths } from "astro";
import { passagesOf, spokenTalks } from "../../search/transcripts";

/** What is said in each passage of a talk. The search page knows when each one starts. */
export const getStaticPaths: GetStaticPaths = () =>
  spokenTalks.map((talk) => ({
    params: { slug: talk.slug },
    props: { texts: passagesOf(talk).map(([, text]) => text) },
  }));

export const GET: APIRoute = ({ props }) => Response.json(props.texts);
