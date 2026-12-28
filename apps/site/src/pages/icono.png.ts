import type { APIRoute } from "astro";
import sharp from "sharp";

const SIZE = 512;

/** The favicon for phones and search engines, which want a bitmap. */
export const GET: APIRoute = async () => {
  const icon = await sharp("public/favicon.svg", { density: 1152 }).resize(SIZE).png().toBuffer();
  return new Response(new Uint8Array(icon), { headers: { "Content-Type": "image/png" } });
};
