import type { APIRoute } from "astro";
import { drawCover } from "../../covers/cover";
import { talks, type Talk } from "../../data/talks";

export function getStaticPaths() {
  return talks.map((talk) => ({ params: { slug: talk.slug }, props: { talk } }));
}

export const GET: APIRoute<{ talk: Talk }> = ({ props }) =>
  new Response(drawCover(props.talk), { headers: { "Content-Type": "image/svg+xml" } });
