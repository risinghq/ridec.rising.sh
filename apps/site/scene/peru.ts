/**
 * A cut through Peru, with a place for the work of each group. The same things stand
 * in two layouts, for a wide screen and for a phone. One unit is 100 pixels of the wide one.
 */

import * as THREE from "three";
import { DAY, INK, NIGHT, PALE } from "./colours";
import { range, type Kit, type Point } from "./kit";
import { fillSea, heightAt, LAYER, layEarth, type Land } from "./land";
import {
  algae,
  balloon,
  buriedWalls,
  detector,
  gravitationalWaves,
  openAirScreen,
  signpost,
  soilProbe,
  telescope,
} from "./outdoors";
import { ROOM_DEEP, ROOM_HIGH, ROOM_WIDE, rooms } from "./rooms";

export type LayoutName = "wide" | "phone";

type Spot = { at: Point; scale: number };

type Layout = {
  /** In CSS pixels. */
  size: [wide: number, high: number];
  top: number;
  land: Land;
  /** The left wall, and how many rooms are side by side. */
  laboratory: { left: number; columns: number };
  screen: Spot;
  balloon: Spot;
  waves: Spot;
  signpost: Spot;
  probe: Spot;
  walls: Spot;
  telescopes: { x: number; scale: number; aim: number }[];
  /** The layer of earth the telescopes stand on. */
  telescopesOn: number;
};

export const layouts: Record<LayoutName, Layout> = {
  wide: {
    size: [1440, 2340],
    top: 15.4,
    land: {
      left: -7.2,
      right: 7.2,
      bottom: -8,
      shore: -4.2,
      shelf: 3.4,
      riseAt: (x, layer) => {
        if (x < 3.6) return 0;
        const climb = Math.min(1, (x - 3.6) / 3.6);
        const ridges =
          0.5 * Math.sin(x * 2.3 + layer * 1.9) + 0.22 * Math.sin(x * 6.1 + layer * 3.1);
        return climb ** 0.8 * (1.5 + layer * 0.95) + climb * ridges * (0.35 + layer * 0.16);
      },
      chambers: [
        { left: -2.6, right: 2, bottom: -4.1, top: -1.95 },
        { left: 3.02, right: 3.54, bottom: -1.5, top: -0.12 },
      ],
      cavern: { x: 4.9, y: -4.4 },
    },
    laboratory: { left: -2.95, columns: 4 },
    screen: { at: [-0.9, 4.68, -1.1], scale: 1 },
    balloon: { at: [3.4, 11.1, -1], scale: 0.87 },
    waves: { at: [-4.7, 7.9, -1], scale: 1 },
    signpost: { at: [-3.55, 0.1, -0.6], scale: 1 },
    probe: { at: [3.28, 0.1, -0.35], scale: 1 },
    walls: { at: [-0.3, -4.1, -0.75], scale: 1 },
    telescopes: [
      { x: 4.6, scale: 1, aim: 0.5 },
      { x: 5.65, scale: 1.2, aim: -0.35 },
      { x: 6.65, scale: 0.95, aim: 0.45 },
    ],
    telescopesOn: 0,
  },
  phone: {
    size: [390, 1807],
    top: 19.5,
    land: {
      left: -3,
      right: 3,
      bottom: -8.3,
      shore: -2.2,
      shelf: 1.3,
      riseAt: (x, layer) => {
        // The mountain starts behind the laboratory.
        if (layer < 4 || x < -1.6) return 0;
        const climb = Math.min(1, (x + 1.6) / 4.6);
        const ridges = 0.4 * Math.sin(x * 2.3 + layer * 1.9);
        return climb ** 0.5 * (8.9 + (layer - 4) * 1.1) + climb * ridges;
      },
      chambers: [
        { left: -0.98, right: 2.7, bottom: -3.5, top: -1.78 },
        { left: -1.52, right: -1.1, bottom: -1.5, top: -0.12 },
      ],
      cavern: { x: 0.95, y: -5.95 },
    },
    laboratory: { left: -1.5, columns: 3 },
    screen: { at: [-0.35, 6.18, -1.1], scale: 1 },
    balloon: { at: [0.9, 13, -1], scale: 0.66 },
    waves: { at: [-1.55, 9.5, -1], scale: 0.72 },
    signpost: { at: [-2, 0.1, -0.6], scale: 0.85 },
    probe: { at: [-1.31, 0.1, 0.05], scale: 0.9 },
    walls: { at: [0.86, -3.5, -0.75], scale: 0.8 },
    telescopes: [
      { x: 1.3, scale: 0.75, aim: 0.5 },
      { x: 2, scale: 0.9, aim: -0.35 },
      { x: 2.6, scale: 0.7, aim: 0.45 },
    ],
    telescopesOn: 4,
  },
};

/** The work of one group: where it is, and how it looks from close. */
export type Place = {
  slug: string;
  bounds: THREE.Box3;
  closeUp: CloseUp;
};

export type CloseUp = {
  centre: THREE.Vector3;
  /** How much of the scene is seen from top to bottom, in units. */
  high: number;
  ground: string;
};

export function buildPeru(kit: Kit, name: LayoutName): Place[] {
  const layout = layouts[name];

  layEarth(kit, layout.land);
  fillSea(kit, layout.land);

  return [...buildLaboratory(kit, layout), ...setOutdoors(kit, layout)];
}

function buildLaboratory(kit: Kit, { laboratory: { left, columns } }: Layout): Place[] {
  const floor = 0.12;
  const z = -1.3;
  const slugs = Object.keys(rooms);
  const levels = slugs.length / columns;
  const wide = columns * ROOM_WIDE;
  const middle = left + wide / 2;

  for (const level of range(levels)) {
    const base = floor + level * ROOM_HIGH;
    kit.box([wide + 0.2, 0.1, ROOM_DEEP + 0.1], PALE, [middle, base, z]);
    for (const edge of range(columns + 1)) {
      const x = left + edge * ROOM_WIDE;
      kit.box([0.09, ROOM_HIGH, ROOM_DEEP], PALE, [x, base + ROOM_HIGH / 2, z]);
    }
  }
  kit.box([wide + 0.4, 0.14, ROOM_DEEP + 0.3], INK, [middle, floor + levels * ROOM_HIGH, z]);

  return slugs.map((slug, index) => {
    const level = levels - 1 - Math.floor(index / columns);
    const x = left + ((index % columns) + 0.5) * ROOM_WIDE;
    const base = floor + level * ROOM_HIGH;
    const { wall, furnish } = rooms[slug];

    const lit = kit.matte(wall, { emissive: wall, emissiveIntensity: 0.4 });
    kit.box([ROOM_WIDE, ROOM_HIGH, 0.08], lit, [x, base + ROOM_HIGH / 2, z - ROOM_DEEP / 2]);
    kit.place([x, base + 0.05, z + 0.1], 1, () => furnish(kit));

    const front = z + ROOM_DEEP / 2;
    const bounds = new THREE.Box3(
      new THREE.Vector3(x - ROOM_WIDE / 2, base, front),
      new THREE.Vector3(x + ROOM_WIDE / 2, base + ROOM_HIGH, front),
    );
    const centre = new THREE.Vector3(x, base + 0.78, z);
    return { slug, bounds, closeUp: { centre, high: 1.55, ground: DAY } };
  });
}

function setOutdoors(kit: Kit, layout: Layout): Place[] {
  const { land } = layout;

  const set = (
    slug: string,
    { at, scale }: Spot,
    build: () => void,
    look: { high: number; ground?: string; up?: number },
  ): Place => {
    const bounds = new THREE.Box3().setFromObject(kit.place(at, scale, build));
    const centre = bounds.getCenter(new THREE.Vector3());
    centre.y += look.up ?? 0;
    return { slug, bounds, closeUp: { centre, high: look.high, ground: look.ground ?? DAY } };
  };

  const [x, y] = [land.cavern.x, land.cavern.y];
  const onLand: Spot = { at: [0, 0, 0], scale: 1 };

  return [
    set("proyecto-wanka", layout.balloon, () => balloon(kit), {
      high: 4.4,
      ground: NIGHT,
      up: -1.7,
    }),
    set("computacion-utec", layout.waves, () => gravitationalWaves(kit), {
      high: 2.6,
      ground: NIGHT,
    }),
    set("space-unmsm", layout.screen, () => openAirScreen(kit), { high: 2.3 }),
    set("astronomia-trujillo", onLand, () => setTelescopes(kit, layout), { high: 3 }),
    set("los-caminos-de-feynman", layout.signpost, () => signpost(kit), { high: 2.5 }),
    set("instrumentacion-unmsm", layout.probe, () => soilProbe(kit), { high: 2.6 }),
    set("macroalgas-del-peru", onLand, () => plantAlgae(kit, land), { high: 3.4 }),
    set("altas-energias-uni", layout.walls, () => buriedWalls(kit), { high: 2.5, up: 0.2 }),
    set("altas-energias-pucp", { at: [x, y, -0.8], scale: 1 }, () => detector(kit), { high: 3.5 }),
  ];
}

function setTelescopes(kit: Kit, { land, telescopes, telescopesOn }: Layout) {
  const z = -LAYER * (telescopesOn + 0.5);
  for (const { x, scale, aim } of telescopes) {
    kit.place([x, heightAt(land, x, telescopesOn), z], scale, () => telescope(kit, aim));
  }
}

function plantAlgae(kit: Kit, land: Land) {
  const [from, to] = [land.left + 0.1, land.shore - land.shelf * 0.2];
  const plants = Math.round((to - from) * 11);
  algae(kit, { from, to, plants, floorAt: (x) => heightAt(land, x, 0) });
}
