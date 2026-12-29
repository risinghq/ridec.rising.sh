/** The solid shapes everything in the scene is made of. */

import * as THREE from "three";

export type Point = [x: number, y: number, z: number];
export type Outline = [x: number, y: number][] | THREE.Shape;
export type Paint = string | THREE.Material;
type Draw = (context: CanvasRenderingContext2D, wide: number, high: number) => void;

export type Kit = ReturnType<typeof makeKit>;

const ORIGIN: Point = [0, 0, 0];

export function makeKit(scene: THREE.Scene) {
  let parent: THREE.Object3D = scene;

  function add(geometry: THREE.BufferGeometry, paint: Paint, at = ORIGIN, turn = ORIGIN) {
    const mesh = new THREE.Mesh(geometry, materialOf(paint));
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Without this a thing that touches the floor has a lit gap under it.
    mesh.material.shadowSide = THREE.DoubleSide;
    parent.add(mesh);
  }

  return {
    matte,

    /** Everything `build` adds is measured from `at`, so a thing is modelled around zero. */
    place(at: Point, scale: number, build: () => void): THREE.Group {
      const group = new THREE.Group();
      group.position.set(...at);
      group.scale.setScalar(scale);
      parent.add(group);

      const outer = parent;
      parent = group;
      build();
      parent = outer;

      return group;
    },

    /** A box with rounded edges. */
    box([wide, high, deep]: Point, paint: Paint, at?: Point, turn?: Point, round = 0.03) {
      const edge = Math.min(round, wide / 2.01, high / 2.01, deep / 2.01);
      const x = wide / 2 - edge;
      const y = high / 2 - edge;
      const outline: Outline = [
        [-x, -y],
        [x, -y],
        [x, y],
        [-x, y],
      ];
      add(slab(outline, deep - edge * 2, edge), paint, at, turn);
    },

    /** A round thing from its half profile: [[radius, height], ...]. */
    turned(profile: [radius: number, height: number][], paint: Paint, at?: Point, turn?: Point) {
      const solid = materialOf(paint);
      solid.side = THREE.DoubleSide;
      const points = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
      add(new THREE.LatheGeometry(points, 72), solid, at, turn);
    },

    /** A sheet or a leaf: a flat outline with a thickness. */
    cut(outline: Outline, depth: number, paint: Paint, at?: Point, turn?: Point, round = 0.02) {
      add(slab(outline, depth, round), paint, at, turn);
    },

    /** A rope, a stem or a wire through the points given. */
    tube(points: Point[], thickness: number, paint: Paint) {
      const path = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
      const length = Math.max(24, points.length * 10);
      add(new THREE.TubeGeometry(path, length, thickness, 12), paint);
    },

    ball(size: number, paint: Paint, at?: Point) {
      add(new THREE.SphereGeometry(size, 40, 28), paint, at);
    },

    /** A paint drawn by hand, for what is printed or written on something. */
    printed(draw: Draw, wide = 1024, high = 1024) {
      const canvas = document.createElement("canvas");
      canvas.width = wide;
      canvas.height = high;
      draw(canvas.getContext("2d")!, wide, high);

      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      return matte("#ffffff", { map });
    },
  };
}

function matte(color: string, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...options });
}

function materialOf(paint: Paint): THREE.Material {
  return typeof paint === "string" ? matte(paint) : paint;
}

function slab(outline: Outline, depth: number, round: number) {
  const shape =
    outline instanceof THREE.Shape
      ? outline
      : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const solid = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 24,
    bevelEnabled: round > 0,
    bevelSize: round,
    bevelThickness: round,
    bevelSegments: 3,
  });

  solid.translate(0, 0, -depth / 2);
  fitPrint(solid);
  return solid;
}

/** Lays a printed paint once over the front of a shape. */
function fitPrint(solid: THREE.BufferGeometry) {
  solid.computeBoundingBox();
  const { min, max } = solid.boundingBox!;
  const { position, uv } = solid.attributes;

  for (let index = 0; index < uv.count; index += 1) {
    uv.setXY(
      index,
      (position.getX(index) - min.x) / (max.x - min.x),
      (position.getY(index) - min.y) / (max.y - min.y),
    );
  }
}

/** Numbers from 0 to 1 that are the same on every run. */
export function randomFrom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}
