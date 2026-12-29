/** Draws a cover with its title for each talk, to upload to YouTube, in `thumbnails`. */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { talkCard } from "../src/cards/card";
import { drawThumbnail } from "../src/cards/draw";
import { talks } from "../src/data/talks";

const folder = join(import.meta.dirname, "../thumbnails");
mkdirSync(folder, { recursive: true });

// The date comes first because YouTube also lists the videos by date.
await Promise.all(
  talks.map(async (talk) => {
    const picture = await drawThumbnail(talkCard(talk));
    await Bun.write(join(folder, `${talk.published}-${talk.slug}.jpg`), picture);
  }),
);

console.log(`${talks.length} pictures in ${folder}`);
