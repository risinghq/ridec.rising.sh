/** The picture of a talk before it plays, from YouTube. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const posters = join(import.meta.dirname, "../src/assets/posters");

/** Old recordings only have the second size. */
const SIZES = ["maxresdefault", "hqdefault"];

async function pictureFrom(id: string): Promise<ArrayBuffer> {
  for (const size of SIZES) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`);
    if (response.ok) return response.arrayBuffer();
  }
  throw new Error(`YouTube has no video "${id}"`);
}

/** The crop removes the black bars of the second size. */
export async function addMissingPosters(ids: string[]): Promise<void> {
  const missing = ids.filter((id) => !existsSync(join(posters, `${id}.webp`)));

  for (const id of missing) {
    await sharp(await pictureFrom(id))
      .resize(960, 540, { fit: "cover" })
      .webp({ quality: 80 })
      .toFile(join(posters, `${id}.webp`));
  }
}
