import type { APIRoute } from "astro";
import { route } from "../data/playlists";
import { ORBIT_BOX, wholeOrbit } from "../lorenz/orbit";

/** One file for every page that draws the orbit, since the line is long. */
export const GET: APIRoute = () => {
  const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ORBIT_BOX}"><path d="${wholeOrbit(route.length)}" fill="none" stroke="#7d7f8f" stroke-width=".07"/></svg>`;

  return new Response(drawing, { headers: { "Content-Type": "image/svg+xml" } });
};
