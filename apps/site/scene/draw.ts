/** Runs in a browser: draws the scene with real light, as render.ts asks. */

import * as THREE from "three";
import { makeKit } from "./kit";
import { buildPeru, layouts, type CloseUp, type LayoutName, type Place } from "./peru";

export type Order = {
  layout: LayoutName;
  /** The group to see from close. Without it, the picture is the whole scene. */
  closeUp?: string;
  /** Pixels to a CSS pixel. */
  density: number;
  /** How many times the scene is drawn to average it. */
  passes: number;
};

/** Where a place is in the whole picture, in percent of it. */
export type Area = { slug: string; left: number; top: number; width: number; height: number };

export type Drawn = { url: string; areas: Area[] };

type View = {
  camera: THREE.PerspectiveCamera;
  size: [wide: number, high: number];
  ground: string | null;
  /** The part of the scene that needs sharp shadows. */
  centre: THREE.Vector3;
  radius: number;
  shadowMap: number;
};

const CLOSE_SIZE: [number, number] = [1440, 760];
const SHADOW_MAP_PX = { all: 2048, close: 1024 };
const LAMP = { from: [-6, 9, 7], light: 1.9, wide: 2.4 };
const SKY = { light: 1.8, parts: 3, lowest: 0.25 };
const BOUNCED_LIGHT = 0.7;
/** Comes from the viewer and throws no shadow, so the rooms are not dark inside. */
const FRONT_LIGHT = 1.1;
/** Farther than anything in the scene that could throw a shadow. */
const LAMP_DISTANCE = 40;

let built: { layout: LayoutName; scene: THREE.Scene; places: Place[] } | undefined;
let renderer: THREE.WebGLRenderer | undefined;

export function drawPicture({ layout, closeUp, density, passes }: Order): Drawn {
  if (built?.layout !== layout) built = build(layout);
  const { scene, places } = built;

  const place = places.find(({ slug }) => slug === closeUp);
  if (closeUp && !place) throw new Error(`${closeUp} has no place in the scene`);

  const view = place ? viewFromClose(place.closeUp) : viewOfAll(layout);
  const [wide, high] = view.size.map((side) => Math.round(side * density));
  const light = averagePasses(scene, view, [wide, high], passes);
  const canvas = paint(light, [wide, high], view.ground);

  return {
    url: canvas.toDataURL("image/webp", 0.88),
    areas: place ? [] : places.map((each) => areaOf(each, view.camera)),
  };
}

function build(layout: LayoutName) {
  const scene = new THREE.Scene();
  const places = buildPeru(makeKit(scene), layout);
  return { layout, scene, places };
}

/** Far away with a narrow lens, so the cut stays flat. */
function viewOfAll(name: LayoutName): View {
  const { size, top, land } = layouts[name];
  const distance = 110;
  const middle = (top + land.bottom) / 2;
  const camera = cameraFor(size, top - land.bottom, distance);

  camera.position.set(0, middle + distance * 0.15, distance);
  camera.lookAt(0, middle, 0);
  camera.updateMatrixWorld();
  const radius = Math.hypot(top - land.bottom, land.right - land.left) / 2;
  return {
    camera,
    size,
    ground: null,
    centre: new THREE.Vector3(0, middle, -1),
    radius,
    shadowMap: SHADOW_MAP_PX.all,
  };
}

function viewFromClose({ centre, high, ground }: CloseUp): View {
  const distance = high * 2.8;
  const camera = cameraFor(CLOSE_SIZE, high, distance);
  const towards = new THREE.Vector3(0.13, 0.2, 1).normalize();

  camera.position.copy(centre).addScaledVector(towards, distance);
  camera.lookAt(centre);
  camera.updateMatrixWorld();
  return {
    camera,
    size: CLOSE_SIZE,
    ground,
    centre,
    radius: high * 1.3,
    shadowMap: SHADOW_MAP_PX.close,
  };
}

function cameraFor([wide, high]: [number, number], visible: number, distance: number) {
  const angle = (2 * Math.atan(visible / 2 / distance) * 180) / Math.PI;
  return new THREE.PerspectiveCamera(angle, wide / high, 0.1, 300);
}

function averagePasses(scene: THREE.Scene, view: View, size: [number, number], passes: number) {
  const [wide, high] = size;
  renderer ??= startRenderer();
  const target = new THREE.WebGLRenderTarget(wide, high, { type: THREE.FloatType });
  const lights = new THREE.Group();
  const lamp = addLamp(lights, view, LAMP.light);
  const sky = Array.from({ length: SKY.parts }, () => addLamp(lights, view, SKY.light / SKY.parts));
  lights.add(new THREE.HemisphereLight("#ffffff", "#ffffff", BOUNCED_LIGHT));
  const front = new THREE.DirectionalLight("#ffffff", FRONT_LIGHT);
  front.position.set(0, 0.2, 1);
  lights.add(front);
  scene.add(lights);

  const sum = new Float32Array(wide * high * 4);
  const pass = new Float32Array(sum.length);

  // Each pass moves the lamp and the camera by a hair and takes other parts of the
  // sky. Their mean has soft shadows, dark corners and smooth edges.
  for (let index = 1; index <= passes; index += 1) {
    const [u, v] = spread(index);
    const [x, y, z] = LAMP.from;
    aim(lamp, view, [x + (u - 0.5) * LAMP.wide * 2, y, z + (v - 0.5) * LAMP.wide * 2]);
    sky.forEach((light, part) => aim(light, view, partOfSky(index * SKY.parts + part)));

    view.camera.setViewOffset(wide, high, u - 0.5, v - 0.5, wide, high);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, view.camera);
    renderer.readRenderTargetPixels(target, 0, 0, wide, high, pass);
    for (let at = 0; at < sum.length; at += 1) sum[at] += pass[at] / passes;
  }

  view.camera.clearViewOffset();
  scene.remove(lights);
  for (const light of [lamp, ...sky]) light.dispose();
  target.dispose();
  return sum;
}

function startRenderer() {
  const started = new THREE.WebGLRenderer({ alpha: true });
  started.shadowMap.enabled = true;
  started.setClearColor(0x000000, 0);
  return started;
}

function addLamp(lights: THREE.Group, { centre, radius, shadowMap }: View, intensity: number) {
  const light = new THREE.DirectionalLight(0xffffff, intensity);
  light.castShadow = true;
  light.shadow.mapSize.set(shadowMap, shadowMap);
  light.shadow.normalBias = radius * 0.003;
  light.shadow.bias = -0.0005;
  light.shadow.radius = 3;

  const frame = light.shadow.camera;
  frame.left = frame.bottom = -radius * 1.1;
  frame.right = frame.top = radius * 1.1;
  frame.near = 0.1;
  frame.far = LAMP_DISTANCE * 2;

  light.target.position.copy(centre);
  lights.add(light, light.target);
  return light;
}

function aim(light: THREE.DirectionalLight, { centre }: View, from: number[]) {
  const direction = new THREE.Vector3(...from).normalize();
  light.position.copy(centre).addScaledVector(direction, LAMP_DISTANCE);
}

function partOfSky(index: number): number[] {
  const [around, up] = spread(index);
  const turn = around * Math.PI * 2;
  const rise = SKY.lowest + (1 - SKY.lowest) * Math.sqrt(up);
  const reach = Math.sqrt(1 - rise ** 2);
  return [Math.cos(turn) * reach, rise, Math.sin(turn) * reach];
}

/** Even points in a square, so that few passes leave no grain. */
function spread(index: number): [number, number] {
  return [(index * 0.7548776662) % 1, (index * 0.5698402909) % 1];
}

/** Turns light into the colours of a screen. */
function paint(light: Float32Array, [wide, high]: [number, number], ground: string | null) {
  const canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = high;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(wide, high);

  for (let y = 0; y < high; y += 1) {
    for (let x = 0; x < wide; x += 1) {
      // The picture memory of WebGL starts at the bottom.
      const from = ((high - 1 - y) * wide + x) * 4;
      const to = (y * wide + x) * 4;
      const alpha = light[from + 3];
      for (const part of [0, 1, 2]) {
        image.data[to + part] = alpha ? onScreen(light[from + part] / alpha) : 0;
      }
      image.data[to + 3] = Math.min(1, alpha) * 255;
    }
  }
  context.putImageData(image, 0, 0);

  if (ground) {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = ground;
    context.fillRect(0, 0, wide, high);
  }
  return canvas;
}

function onScreen(linear: number): number {
  const value = Math.min(1, Math.max(0, linear));
  return 255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
}

function areaOf({ slug, bounds }: Place, camera: THREE.Camera): Area {
  const corners = [bounds.min.x, bounds.max.x].flatMap((x) =>
    [bounds.min.y, bounds.max.y].flatMap((y) =>
      [bounds.min.z, bounds.max.z].map((z) => new THREE.Vector3(x, y, z).project(camera)),
    ),
  );
  const across = corners.map(({ x }) => clamp(50 + x * 50));
  const down = corners.map(({ y }) => clamp(50 - y * 50));
  const [left, top] = [Math.min(...across), Math.min(...down)];

  return {
    slug,
    left: rounded(left),
    top: rounded(top),
    width: rounded(Math.max(...across) - left),
    height: rounded(Math.max(...down) - top),
  };
}

function clamp(share: number): number {
  return Math.min(100, Math.max(0, share));
}

function rounded(share: number): number {
  return Math.round(share * 100) / 100;
}
