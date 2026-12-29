import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { LIGHT, lookOf, siteLook, type Look } from "../covers/looks";
import { playlistOf, route } from "../data/playlists";
import type { Talk } from "../data/talks";
import { ORBIT_BOX, stopAt, stretch, wholeOrbit } from "../lorenz/orbit";
import { CARD_HEIGHT, CARD_WIDTH, type Card } from "./card";

/** Where the two grounds meet. */
const SEAM = 365;
/** From the title down to the seam, so that no letter touches it. */
const TITLE_GAP = 18;
const EDGE = 56;
const TEXT_WIDTH = 680;
const LOGO_HEIGHT = 48;
const LOGO_TOP = 40;

const ORBIT_SIZE = 550;
const ORBIT_LEFT = 645;

/** YouTube takes pictures of this shape. */
const THUMBNAIL_WIDTH = 1280;
const THUMBNAIL_HEIGHT = 720;

const fonts = await Promise.all(
  ([500, 700] as const).map(async (weight) => ({
    name: "Cabin",
    weight,
    data: await readFile(`node_modules/@fontsource/cabin/files/cabin-latin-${weight}-normal.woff2`),
  })),
);

const logo = await sharp("src/assets/logo.webp").resize({ height: LOGO_HEIGHT }).png().toBuffer();
const lightLogo = await sharp(logo).negate({ alpha: false }).toBuffer();

/** Draws on the square that holds the orbit. */
function overOrbit(drawing: string, { line }: Look): string {
  return `
    <svg x="${ORBIT_LEFT}" y="${SEAM - ORBIT_SIZE / 2}" width="${ORBIT_SIZE}" height="${ORBIT_SIZE}"
      viewBox="${ORBIT_BOX}" fill="none" stroke="${line}">${drawing}</svg>`;
}

function picture(drawing: string, height: number): Buffer {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${height}">${drawing}</svg>`);
}

function drawBackdrop(look: Look, height: number): Promise<Buffer> {
  const { above, below, textAbove } = look;
  const grounds = `
    <rect width="100%" height="100%" fill="${above}"/>
    <rect y="${SEAM}" width="100%" height="100%" fill="${below}"/>`;
  const orbit = `<path d="${wholeOrbit(route.length)}" stroke-width=".07" opacity=".7"/>`;

  return sharp(picture(grounds + overOrbit(orbit, look), height))
    .composite([{ input: textAbove === LIGHT ? lightLogo : logo, left: EDGE, top: LOGO_TOP }])
    .png()
    .toBuffer();
}

const backdrops = new Map<string, Promise<Buffer>>();

/** What the cards of a look share, drawn once because the line is long. */
function backdropOf(look: Look, height: number): Promise<Buffer> {
  const key = `${look.above} ${look.below} ${height}`;
  const backdrop = backdrops.get(key) ?? drawBackdrop(look, height);
  backdrops.set(key, backdrop);
  return backdrop;
}

/** Marks the talk, and the stretch of the orbit that its playlist takes. */
function mark(talk: Talk, height: number): Buffer {
  const { talks } = playlistOf(talk);
  const first = route.indexOf(talks[0]);
  const [across, down] = stopAt(route.indexOf(talk));
  const look = lookOf(talk);

  const drawing = `
    <path d="${stretch(first, first + talks.length - 1)}" stroke-width=".34" stroke-linecap="round"/>
    <circle cx="${across}" cy="${down}" r="1.5" fill="${look.above}" stroke-width=".7"/>`;
  return picture(overOrbit(drawing, look), height);
}

function titleSize(title: string): number {
  if (title.length <= 32) return 92;
  if (title.length <= 60) return 72;
  return 60;
}

function block(style: Record<string, string | number>, children: unknown) {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

async function text({ title, by, kind }: Card, look: Look, height: number): Promise<Buffer> {
  const heading = block(
    {
      height: SEAM - TITLE_GAP,
      alignItems: "flex-end",
      paddingBottom: TITLE_GAP,
      color: look.textAbove,
      fontSize: titleSize(title),
      fontWeight: 700,
      letterSpacing: "-0.03em",
      lineHeight: 1.04,
      textWrap: "balance",
    },
    title,
  );
  const facts = block(
    {
      flexDirection: "column",
      paddingTop: 72,
      gap: 6,
      color: look.textBelow,
      fontSize: 34,
    },
    [block({ fontWeight: 700, textWrap: "balance" }, by), block({ fontWeight: 500 }, kind)],
  );
  const page = block(
    {
      flexDirection: "column",
      width: TEXT_WIDTH + EDGE,
      paddingLeft: EDGE,
      fontFamily: "Cabin",
    },
    [heading, facts],
  );

  const drawing = await satori(page as Parameters<typeof satori>[0], {
    width: CARD_WIDTH,
    height,
    fonts,
  });
  return Buffer.from(drawing);
}

async function draw(card: Card, height: number): Promise<Buffer> {
  const look = card.talk ? lookOf(card.talk) : siteLook;
  const layers = [...(card.talk ? [mark(card.talk, height)] : []), await text(card, look, height)];

  return sharp(await backdropOf(look, height))
    .composite(layers.map((input) => ({ input })))
    .png()
    .toBuffer();
}

/** The picture for a shared link. */
export async function drawCard(card: Card): Promise<Buffer> {
  return sharp(await draw(card, CARD_HEIGHT))
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

/** The same picture in the shape of a video, for YouTube. */
export async function drawThumbnail(card: Card): Promise<Buffer> {
  const height = (CARD_WIDTH * THUMBNAIL_HEIGHT) / THUMBNAIL_WIDTH;

  return sharp(await draw(card, height))
    .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT)
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}
