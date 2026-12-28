import { toPath, type Flat } from "./projection";
import { distance, START, TIME_STEP, trajectory, type Point } from "./system";

export const DURATION = 30;
export const CHART = { width: 1000, height: 400 };

/** Half the width of a lobe: past this, the two points are in other places. */
const APART = 10;
const X_LIMIT = 20;

export type Divergence = {
  first: string;
  second: string;
  /** Time at which the two paths are apart, in the units of the equations. */
  splitsAt: number;
};

function toChart(points: readonly Point[]): Flat[] {
  return points.map(([x], index) => [
    (index / (points.length - 1)) * CHART.width,
    CHART.height / 2 - (x / X_LIMIT) * (CHART.height / 2),
  ]);
}

/** Two paths that start `gap` apart, drawn as x over time. */
export function diverge(gap: number): Divergence {
  const steps = DURATION / TIME_STEP;
  const first = trajectory(START, steps);
  const second = trajectory([START[0] + gap, START[1], START[2]], steps);

  const splitStep = first.findIndex((point, index) => distance(point, second[index]) > APART);

  return {
    first: toPath(toChart(first)),
    second: toPath(toChart(second)),
    splitsAt: splitStep * TIME_STEP,
  };
}
