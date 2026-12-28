export type Point = readonly [x: number, y: number, z: number];

export const TIME_STEP = 0.01;

/** On the attractor already, so a path from here has no approach to it. */
export const START: Point = [-7.13, -7.44, 25.2];

const SIGMA = 10;
const RHO = 28;
const BETA = 8 / 3;

function slope([x, y, z]: Point): Point {
  return [SIGMA * (y - x), x * (RHO - z) - y, x * y - BETA * z];
}

function advance(point: Point, direction: Point, time: number): Point {
  return [
    point[0] + direction[0] * time,
    point[1] + direction[1] * time,
    point[2] + direction[2] * time,
  ];
}

/** One fourth-order Runge-Kutta step of the Lorenz equations. */
function step(point: Point): Point {
  const first = slope(point);
  const second = slope(advance(point, first, TIME_STEP / 2));
  const third = slope(advance(point, second, TIME_STEP / 2));
  const fourth = slope(advance(point, third, TIME_STEP));

  const mean = (axis: 0 | 1 | 2) =>
    (first[axis] + 2 * second[axis] + 2 * third[axis] + fourth[axis]) / 6;

  return advance(point, [mean(0), mean(1), mean(2)], TIME_STEP);
}

export function trajectory(start: Point, steps: number): Point[] {
  const points = [start];

  for (let index = 0; index < steps; index += 1) {
    points.push(step(points[index]));
  }

  return points;
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
