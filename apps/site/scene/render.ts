/**
 * Draws the pictures of the scene into src/peru. It needs Google Chrome.
 *
 *   bun run pictures                    every picture
 *   bun run pictures wide gica-pucp     only these
 *   bun run pictures --draft --out DIR  small and grainy, to look while you model
 */

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium, type Page } from "playwright-core";
import groups from "../src/data/groups.json";
import type { Area, Drawn, Order } from "./draw";
import type { LayoutName } from "./peru";

const FINAL = { density: 1.25, passes: 16 };
const DRAFT = { density: 0.6, passes: 6 };
/** A phone has more pixels to a CSS pixel. */
const PHONE_DENSITY = 2;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    draft: { type: "boolean", default: false },
    out: { type: "string", default: join(import.meta.dir, "../src/peru") },
  },
});

const quality = values.draft ? DRAFT : FINAL;
const isWanted = (name: string) => positionals.length === 0 || positionals.includes(name);

await mkdir(join(values.out, "groups"), { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  await drawAll(await openScene());
} finally {
  await browser.close();
}

async function openScene(): Promise<Page> {
  const bundle = await Bun.build({
    entrypoints: [join(import.meta.dir, "draw.ts")],
    target: "browser",
    format: "esm",
  });
  const script = await bundle.outputs[0].text();

  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(error.message));
  await page.route("http://scene.local/**", (route) =>
    route.request().url().endsWith("/draw.js")
      ? route.fulfill({ contentType: "text/javascript", body: script })
      : route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
  );
  await page.goto("http://scene.local/");
  return page;
}

async function drawAll(page: Page) {
  for (const layout of ["wide", "phone"] as const) {
    if (isWanted(layout)) await drawLayout(page, layout);
    if (layout === "phone") continue;

    for (const { slug } of groups) {
      if (isWanted(slug)) await draw(page, { layout, closeUp: slug, ...quality }, `groups/${slug}`);
    }
  }
}

async function drawLayout(page: Page, layout: LayoutName) {
  const density = layout === "phone" && !values.draft ? PHONE_DENSITY : quality.density;
  const areas = await draw(page, { layout, ...quality, density }, layout);
  await Bun.write(join(values.out, `${layout}.json`), `${JSON.stringify(areas, null, 2)}\n`);
}

async function draw(page: Page, order: Order, name: string): Promise<Area[]> {
  const { url, areas } = await page.evaluate(async (wanted): Promise<Drawn> => {
    const scene = await import("/draw.js" as string);
    return scene.drawPicture(wanted);
  }, order);

  const picture = Buffer.from(url.split(",")[1], "base64");
  await Bun.write(join(values.out, `${name}.webp`), picture);
  console.log(`${name}.webp ${Math.round(picture.length / 1024)} KB`);
  return areas;
}
