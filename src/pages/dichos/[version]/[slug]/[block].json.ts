import type { APIRoute, GetStaticPaths } from "astro";
import { blocksOf, spokenTalks, version } from "../../../../search/table";

/** Who says what in a part of a talk. The search page knows when each passage starts. */
export const getStaticPaths: GetStaticPaths = () =>
  spokenTalks.flatMap((talk) =>
    blocksOf(talk).map((said, block) => ({
      params: { version, slug: talk.slug, block: String(block) },
      props: { said },
    })),
  );

export const GET: APIRoute = ({ props }) => Response.json(props.said);
