import type { APIRoute, GetStaticPaths } from "astro";
import { passagesOf } from "../../data/transcripts";
import { spokenTalks } from "../../search/table";
import type { Said } from "../../search/words";

/** Who says what in each passage of a talk. The search page knows when each one starts. */
export const getStaticPaths: GetStaticPaths = () =>
  spokenTalks.map((talk) => ({
    params: { slug: talk.slug },
    props: { said: passagesOf(talk).map(({ name, text }): Said => [name, text]) },
  }));

export const GET: APIRoute = ({ props }) => Response.json(props.said);
