import type { APIRoute } from "astro";
import { fullAddress } from "../data/site";

export const GET: APIRoute = () => {
  const rules = ["User-agent: *", "Allow: /", "", `Sitemap: ${fullAddress("/sitemap-index.xml")}`];
  return new Response(`${rules.join("\n")}\n`);
};
