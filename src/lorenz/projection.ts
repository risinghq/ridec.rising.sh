import type { Point } from "./system";

export type Flat = readonly [across: number, down: number];

export type View = {
  /** Turn around the axis that joins the two lobes, in radians. */
  turn: number;
  /** Lean on the page, in radians. */
  lean: number;
};

/** The angle of the drawing in the RIdeC logo: one lobe above the other. */
export const LOGO_VIEW: View = { turn: 0.5, lean: 0.12 };

const CENTRE_Z = 25;

/** Flattens a point so that x, which separates the lobes, runs up the page. */
export function project([x, y, z]: Point, { turn, lean }: View): Flat {
  const height = z - CENTRE_Z;
  const up = x * Math.cos(turn) + y * Math.sin(turn);

  return [
    height * Math.cos(lean) + up * Math.sin(lean),
    height * Math.sin(lean) - up * Math.cos(lean),
  ];
}

export function toPath(points: readonly Flat[]): string {
  const [first, ...rest] = points.map(
    ([across, down]) => `${across.toFixed(2)} ${down.toFixed(2)}`,
  );

  return `M${first}L${rest.join(" ")}`;
}
