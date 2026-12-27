import type { APIRoute, GetStaticPaths } from "astro";
import { wordShards } from "../../search/transcripts";

/** The words that start with two letters. The search loads only the ones it needs. */
export const getStaticPaths: GetStaticPaths = () =>
  [...wordShards()].map(([start, shard]) => ({ params: { start }, props: { shard } }));

export const GET: APIRoute = ({ props }) => Response.json(props.shard);
