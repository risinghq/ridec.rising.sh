import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { playlistOf, route } from "../data/playlists";
import type { Talk } from "../data/talks";
import { ORBIT_BOX, stopAt, stretch, wholeOrbit } from "../lorenz/orbit";
import { CARD_HEIGHT, CARD_WIDTH, type Card } from "./cards";

const GROUND = "#eef0f5";
const STRONG = "#f25500";
const INK = "#16161f";

/** Where the light ground ends and the orange one starts. */
const SEAM = 365;
/** From the title down to the seam, so that no letter touches it. */
const TITLE_GAP = 18;
const EDGE = 56;
const TEXT_WIDTH = 680;
const LOGO_HEIGHT = 48;

const ORBIT_SIZE = 550;
const ORBIT_LEFT = 645;

const fonts = await Promise.all(
  ([500, 700] as const).map(async (weight) => ({
    name: "Cabin",
    weight,
    data: await readFile(`node_modules/@fontsource/cabin/files/cabin-latin-${weight}-normal.woff2`),
  })),
);

const logo = await sharp("src/assets/logo.webp").resize({ height: LOGO_HEIGHT }).png().toBuffer();

/** Draws on the square that holds the orbit. */
function overOrbit(drawing: string): string {
  return `
    <svg x="${ORBIT_LEFT}" y="${SEAM - ORBIT_SIZE / 2}" width="${ORBIT_SIZE}" height="${ORBIT_SIZE}"
      viewBox="${ORBIT_BOX}" fill="none" stroke="${INK}">${drawing}</svg>`;
}

function picture(drawing: string): Buffer {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}">${drawing}</svg>`);
}

const grounds = `
  <rect width="100%" height="100%" fill="${GROUND}"/>
  <rect y="${SEAM}" width="100%" height="100%" fill="${STRONG}"/>`;
const orbit = overOrbit(`<path d="${wholeOrbit(route.length)}" stroke-width=".07" opacity=".7"/>`);

/** What every card shares, drawn once because the line is long. */
const backdrop = await sharp(picture(grounds + orbit))
  .composite([{ input: logo, left: EDGE, top: 40 }])
  .png()
  .toBuffer();

/** Marks the talk, and the stretch of the orbit that its playlist takes. */
function mark(talk: Talk): Buffer {
  const { talks } = playlistOf(talk);
  const first = route.indexOf(talks[0]);
  const [across, down] = stopAt(route.indexOf(talk));

  return picture(
    overOrbit(`
      <path d="${stretch(first, first + talks.length - 1)}" stroke-width=".34" stroke-linecap="round"/>
      <circle cx="${across}" cy="${down}" r="1.5" fill="${GROUND}" stroke-width=".7"/>`),
  );
}

function titleSize(title: string): number {
  if (title.length <= 32) return 92;
  if (title.length <= 60) return 72;
  return 60;
}

function block(style: Record<string, string | number>, children: unknown) {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

async function text({ title, by, kind }: Card): Promise<Buffer> {
  const heading = block(
    {
      height: SEAM - TITLE_GAP,
      alignItems: "flex-end",
      paddingBottom: TITLE_GAP,
      fontSize: titleSize(title),
      fontWeight: 700,
      letterSpacing: "-0.03em",
      lineHeight: 1.04,
      textWrap: "balance",
    },
    title,
  );
  const facts = block({ flexDirection: "column", paddingTop: 72, gap: 6, fontSize: 34 }, [
    block({ fontWeight: 700, textWrap: "balance" }, by),
    block({ fontWeight: 500 }, kind),
  ]);
  const page = block(
    {
      flexDirection: "column",
      width: TEXT_WIDTH + EDGE,
      paddingLeft: EDGE,
      color: INK,
      fontFamily: "Cabin",
    },
    [heading, facts],
  );

  const drawing = await satori(page as Parameters<typeof satori>[0], {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts,
  });
  return Buffer.from(drawing);
}

export async function drawCard(card: Card): Promise<Buffer> {
  const layers = [...(card.talk ? [mark(card.talk)] : []), await text(card)];

  return sharp(backdrop)
    .composite(layers.map((input) => ({ input })))
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}
