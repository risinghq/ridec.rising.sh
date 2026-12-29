/** The ground of the scene: the sea, the coast and the Andes, cut open at the front. */

import * as THREE from "three";
import { ORANGE } from "./colours";
import { range, type Kit, type Outline } from "./kit";

/** Layers of earth stand one behind the other. This is how deep each one is. */
export const LAYER = 0.62;
const LAYERS = 7;
const TONES = [ORANGE, "#f7671a", "#fa7a34", "#fb8e50", "#fca26d", "#fdb78c", "#fdcaa9"];
const WAVES = ["#24435a", "#1d3850", "#172c42", "#132437", "#101d2e"];

type Rectangle = { left: number; right: number; bottom: number; top: number };

export type Land = {
  /** What the picture shows, in units. The sea is at zero. */
  left: number;
  right: number;
  bottom: number;
  /** Where the sea ends. */
  shore: number;
  /** How far from the shore the bed takes to reach its deepest. */
  shelf: number;
  /** How high a layer stands at x, on dry land. */
  riseAt: (x: number, layer: number) => number;
  chambers: Rectangle[];
  cavern: { x: number; y: number };
};

/** Room for the edges, which the camera never shows. */
const MARGIN = 2;

export function heightAt(land: Land, x: number, layer: number): number {
  if (x >= land.shore) return 0.1 + land.riseAt(x, layer);

  const out = Math.min(1, (land.shore - x) / land.shelf);
  return -4.6 * out ** 0.75 + 0.12 * Math.sin(x * 5 + layer);
}

export function layEarth(kit: Kit, land: Land) {
  for (const layer of range(LAYERS)) {
    const outline = outlineOf(land, layer);
    if (layer < 2) dig(outline, land);

    const earth = kit.matte(TONES[layer], { emissive: TONES[layer], emissiveIntensity: 0.3 });
    kit.cut(outline, LAYER - 0.05, earth, [0, 0, -LAYER * (layer + 0.5)], [0, 0, 0], 0.012);
  }
}

function outlineOf(land: Land, layer: number): THREE.Shape {
  const shape = new THREE.Shape();
  const [from, to] = [land.left - MARGIN, land.right + MARGIN];

  shape.moveTo(from, land.bottom - 1);
  for (let x = from; x <= to; x += 0.06) shape.lineTo(x, heightAt(land, x, layer));
  shape.lineTo(to, land.bottom - 1);
  return shape;
}

function dig(outline: THREE.Shape, { chambers, cavern }: Land) {
  for (const { left, right, bottom, top } of chambers) {
    const corners = [
      [left, bottom],
      [right, bottom],
      [right, top],
      [left, top],
    ];
    outline.holes.push(new THREE.Path(corners.map(([x, y]) => new THREE.Vector2(x, y))));
  }

  const round = new THREE.Path();
  round.absellipse(cavern.x, cavern.y, 1.85, 1.75, 0, Math.PI * 2, true, 0);
  outline.holes.push(round);
}

export function fillSea(kit: Kit, { left, shore }: Land) {
  WAVES.forEach((tone, layer) => {
    const [from, to] = [left - MARGIN, shore + 0.3];
    const surface = range(Math.ceil((to - from) / 0.08)).map((step): [number, number] => {
      const x = from + step * 0.08;
      return [x, -0.12 + layer * 0.05 + 0.05 * Math.sin(x * 4 + layer * 2.2)];
    });
    const water: Outline = [...surface, [to, -5.4], [from, -5.4]];
    kit.cut(water, LAYER * 0.5, tone, [0, 0, -LAYER * (layer + 2.2)]);
  });
}
