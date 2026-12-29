import phoneAreas from "./phone.json";
import wideAreas from "./wide.json";

type Area = {
  slug: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

/** Where a thing is in the drawing and where its words go, as values of `inset`. */
type Position = {
  area: string;
  /** None when the drawing has no room for them. */
  words?: string;
};

type Spot = {
  slug: string;
  /** The rooms of the building show their words in one shared place. */
  isRoom: boolean;
  wide: Position;
  phone: Position;
  /** On a phone its words lie on the dark part of the sky. */
  isInTheDark: boolean;
};

const ROOM_WORDS = "66% 31% auto 29.6%";

/** Top, right, bottom and left, beside each thing that is not in the building. */
const wideWords: Record<string, string> = {
  "proyecto-wanka": "33.6% 14% auto 61%",
  "computacion-utec": "36.6% 71% auto 7.5%",
  "space-unmsm": "39% 26% auto 53%",
  "los-caminos-de-feynman": "auto 78.5% 38.6% 4.4%",
  "astronomia-trujillo": "64.4% 2% auto 77%",
  "instrumentacion-unmsm": "72% 8% auto 70.8%",
  "macroalgas-del-peru": "84% 72% auto 4.4%",
  "altas-energias-uni": "82.8% 38% auto 33%",
  "altas-energias-pucp": "91% 3% auto 73%",
};

const phoneWords: Record<string, string> = {
  "proyecto-wanka": "20% 62% auto 5%",
  "computacion-utec": "37.8% 46% auto 6.6%",
  "macroalgas-del-peru": "84% 63% auto 5%",
  "altas-energias-uni": "auto 6% 23.6% 36%",
  "altas-energias-pucp": "95.4% 5% auto 38%",
};

/** From the sky down, which is also the order of the keyboard. */
export const spots: Spot[] = wideAreas
  .toSorted((a, b) => a.top - b.top || a.left - b.left)
  .map((area) => {
    const { slug } = area;
    const outdoors = wideWords[slug];

    return {
      slug,
      isRoom: !outdoors,
      wide: { area: insetOf(area), words: outdoors ?? ROOM_WORDS },
      phone: { area: insetOf(onPhone(slug)), words: phoneWords[slug] },
      isInTheDark: slug === "proyecto-wanka",
    };
  });

function onPhone(slug: string): Area {
  const area = phoneAreas.find((candidate) => candidate.slug === slug);
  if (!area) throw new Error(`${slug} is not in phone.json. Run "bun run pictures".`);
  return area;
}

function insetOf({ left, top, width, height }: Area): string {
  const sides = [top, 100 - left - width, 100 - top - height, left];
  return sides.map((side) => `${side.toFixed(2)}%`).join(" ");
}
