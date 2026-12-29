import type { APIRoute } from "astro";
import { SITE } from "../../site";

const SECTIONS = ["grupos", "charlas", "eventos", "articulos", "personas"];

/** The links to a published entry open on the editor's own domain. The page is on the site. */
export const GET: APIRoute = ({ params, redirect }) =>
  SECTIONS.includes(params.section ?? "")
    ? redirect(`${SITE}/${params.section}/${params.slug}`)
    : new Response("Esta página no existe.", { status: 404 });
