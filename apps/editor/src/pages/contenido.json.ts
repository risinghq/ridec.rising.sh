import type { APIRoute } from "astro";
import { collectPublished } from "../collect";

/** Public, because the site shows all of it anyway. */
export const GET: APIRoute = async () =>
  Response.json(await collectPublished(), { headers: { "cache-control": "no-store" } });
