import { LOGO_VIEW, project, toPath, type Flat } from "./projection";
import { START, trajectory } from "./system";

/**
 * Chosen together for the present playlists: from here, and this far apart,
 * no two stops touch and every playlist crosses a wide part of the orbit.
 */
const STEPS_BEFORE_FIRST_STOP = 4630;
export const STEPS_BETWEEN_STOPS = 47;

/** Holds the whole orbit in LOGO_VIEW. */
export const ORBIT_BOX = "-27 -27 54 54";

const firstStop = trajectory(START, STEPS_BEFORE_FIRST_STOP)[STEPS_BEFORE_FIRST_STOP];

export function orbit(stops: number): Flat[] {
  return trajectory(firstStop, stops * STEPS_BETWEEN_STOPS).map((point) =>
    project(point, LOGO_VIEW),
  );
}

export function wholeOrbit(stops: number): string {
  return toPath(orbit(stops));
}

/** The part of the orbit from one stop up to, and including, another. */
export function stretch(first: number, last: number): string {
  const line = orbit(last);
  return toPath(line.slice(first * STEPS_BETWEEN_STOPS, last * STEPS_BETWEEN_STOPS + 1));
}

/** Finds the point for a moment of a talk: a share of the way from its stop to the next. */
export function momentsOn(stops: number): (stop: number, share: number) => Flat {
  const line = orbit(stops);
  return (stop, share) => line[Math.round((stop + share) * STEPS_BETWEEN_STOPS)];
}

export function stopAt(index: number): Flat {
  return orbit(index)[index * STEPS_BETWEEN_STOPS];
}
