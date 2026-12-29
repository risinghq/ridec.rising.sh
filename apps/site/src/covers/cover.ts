import { route } from "../data/playlists";
import type { Talk } from "../data/talks";
import { orbit, STEPS_BETWEEN_STOPS } from "../lorenz/orbit";
import type { Flat } from "../lorenz/projection";
import { lookOf } from "./looks";

export const COVER_WIDTH = 1600;
export const COVER_HEIGHT = 900;

/** Pixels for each unit of the orbit: close enough to tell one cover from another. */
const SCALE = 60;

/** The stop stays this far from the edges. */
const MARGIN_ACROSS = 240;
const MARGIN_DOWN = 200;

const STEPS_BEFORE_STOP = Math.round(STEPS_BETWEEN_STOPS / 2);

const line: Flat[] = orbit(route.length).map(([across, down]) => [across * SCALE, down * SCALE]);

function middle(values: number[]): number {
  return (Math.min(...values) + Math.max(...values)) / 2;
}

function clamp(value: number, least: number, most: number): number {
  return Math.min(Math.max(value, least), most);
}

/** The corner of a frame that centres the talk's stretch and holds its stop. */
function cornerFor(stretch: Flat[], [across, down]: Flat): Flat {
  const left = middle(stretch.map(([x]) => x)) - COVER_WIDTH / 2;
  const top = middle(stretch.map(([, y]) => y)) - COVER_HEIGHT / 2;

  return [
    clamp(left, across - COVER_WIDTH + MARGIN_ACROSS, across - MARGIN_ACROSS),
    clamp(top, down - COVER_HEIGHT + MARGIN_DOWN, down - MARGIN_DOWN),
  ];
}

function isNear([across, down]: Flat): boolean {
  return across > -90 && across < COVER_WIDTH + 90 && down > -90 && down < COVER_HEIGHT + 90;
}

/** Cuts the line where it leaves the frame, so the file holds only what is seen. */
function seen(points: Flat[]): Flat[][] {
  const pieces: Flat[][] = [[]];

  for (const point of points) {
    if (isNear(point)) pieces.at(-1)!.push(point);
    else if (pieces.at(-1)!.length > 0) pieces.push([]);
  }

  return pieces.filter((piece) => piece.length > 2);
}

/** A smooth line in whole pixels: it bends at each point and passes between them. */
function toCurve(points: Flat[]): string {
  const [first, ...rest] = points.map(([x, y]): Flat => [Math.round(x), Math.round(y)]);
  let [across, down] = first;

  const bends = rest.slice(0, -1).map(([x, y], index) => {
    const [afterX, afterY] = rest[index + 1];
    const end: Flat = [Math.round((x + afterX) / 2), Math.round((y + afterY) / 2)];

    const bend = `${x - across} ${y - down} ${end[0] - across} ${end[1] - down}`;
    [across, down] = end;
    return bend;
  });

  return `M${first.join(" ")}q${bends.join(" ").replaceAll(" -", "-")}`;
}

/** The orbit seen from close, with the talk's own stretch of it drawn thick. */
export function drawCover(talk: Talk): string {
  const { above, below, line: stroke } = lookOf(talk);
  const at = route.indexOf(talk) * STEPS_BETWEEN_STOPS;
  const own = line.slice(Math.max(0, at - STEPS_BEFORE_STOP), at + STEPS_BETWEEN_STOPS + 1);
  const [left, top] = cornerFor(own, line[at]);

  const place = (points: Flat[]) => points.map(([x, y]): Flat => [x - left, y - top]);
  const passing = seen(place(line)).map(toCurve).join("");
  const [across, seam] = place([line[at]])[0].map(Math.round);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COVER_WIDTH} ${COVER_HEIGHT}">
<path fill="${above}" d="M0 0h${COVER_WIDTH}v${COVER_HEIGHT}H0z"/>
<path fill="${below}" d="M0 ${seam}h${COVER_WIDTH}V${COVER_HEIGHT}H0z"/>
<g fill="none" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round">
<path stroke-width="4" d="${passing}"/>
<path stroke-width="33" d="${toCurve(place(own))}"/>
<circle cx="${across}" cy="${seam}" r="68" fill="${above}" stroke-width="33"/>
</g>
</svg>`;
}

/** "/charlas/una-charla/" has its cover at "/portadas/una-charla.svg". */
export function coverAddress(talk: Talk): string {
  return `/portadas/${talk.slug}.svg`;
}
