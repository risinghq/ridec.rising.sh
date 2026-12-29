import type { APIRoute, GetStaticPaths } from "astro";
import type { Card } from "../../cards/card";
import { cardsByPage } from "../../cards/cards";
import { drawCard } from "../../cards/draw";

export const getStaticPaths: GetStaticPaths = async () => {
  const cards = await cardsByPage();
  return [...cards].map(([path, card]) => ({
    params: { page: path.replace(/^\/|\/$/g, "") },
    props: { card },
  }));
};

export const GET: APIRoute<{ card: Card }> = async ({ props }) => {
  const picture = await drawCard(props.card);
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": "image/jpeg" } });
};
