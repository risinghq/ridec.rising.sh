import { LOGO_VIEW, project, type View } from "./projection";
import { START, trajectory } from "./system";

const STEPS = 9000;
const INTRO_MS = 4500;
/** The intro opens with both lobes already on the page. */
const INTRO_FIRST_STEPS = 3000;
const STEPS_PER_STROKE = 60;

/** Extent of the flattened attractor, with a margin, in its own units. */
const UNITS_ACROSS = 52;
const UNITS_DOWN = 50;
/** On a phone the lower lobe ends above the introduction. */
const UNITS_DOWN_NARROW = 96;

const RADIANS_PER_PIXEL = 0.006;

type Frame = {
  width: number;
  height: number;
  scale: number;
  centreX: number;
  centreY: number;
};

function measure(canvas: HTMLCanvasElement): Frame {
  const { width, height } = canvas.getBoundingClientRect();
  const narrow = width <= 720;
  const seamShare = getComputedStyle(canvas).getPropertyValue("--seam-share");
  const seam = height * Number(seamShare);

  const scale = narrow
    ? Math.min(width / 44, height / UNITS_DOWN_NARROW)
    : Math.min((width * 0.62) / UNITS_ACROSS, height / UNITS_DOWN);

  return {
    width,
    height,
    scale,
    centreX: width * (narrow ? 0.56 : 0.66),
    centreY: seam,
  };
}

/** The ink of the page above the seam, and the ink on the orange below it. */
function inkFor(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  { height, centreY }: Frame,
): CanvasGradient {
  const style = getComputedStyle(canvas);
  const above = style.getPropertyValue("--ink");
  const below = style.getPropertyValue("--on-strong");
  const seam = centreY / height;

  const ink = context.createLinearGradient(0, 0, 0, height);
  ink.addColorStop(0, above);
  ink.addColorStop(seam, above);
  ink.addColorStop(seam, below);
  ink.addColorStop(1, below);
  return ink;
}

/**
 * Draws the attractor on a canvas: the line runs once when the page opens, and
 * a drag anywhere on the surface turns it.
 */
export function mountAttractor(canvas: HTMLCanvasElement, surface: HTMLElement): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const path = trajectory(START, STEPS);
  const view: View = { ...LOGO_VIEW };

  let frame = measure(canvas);
  let ink = inkFor(canvas, context, frame);
  let drawnSteps = STEPS;
  let queued = false;

  function draw(): void {
    context?.clearRect(0, 0, frame.width, frame.height);
    drawPiece(0, drawnSteps);
  }

  function drawPiece(start: number, end: number): void {
    if (!context) return;

    const { scale, centreX, centreY } = frame;
    context.strokeStyle = ink;
    // Small lobes pack the lines closer, so thinner lines keep the letters clear.
    context.lineWidth = Math.min(Math.max(scale / 16, 0.5), 1);
    context.globalAlpha = 0.62;
    context.lineJoin = "round";

    // Short strokes, so that the line darkens where it crosses itself.
    for (let from = start; from < end; from += STEPS_PER_STROKE) {
      const to = Math.min(from + STEPS_PER_STROKE, end);
      context.beginPath();

      for (let index = from; index <= to; index += 1) {
        const [across, down] = project(path[index], view);
        context.lineTo(centreX + across * scale, centreY + down * scale);
      }

      context.stroke();
    }
  }

  function requestDraw(): void {
    if (queued) return;
    queued = true;

    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  }

  function resize(): void {
    const density = Math.min(window.devicePixelRatio, 2);

    frame = measure(canvas);
    canvas.width = Math.round(frame.width * density);
    canvas.height = Math.round(frame.height * density);
    context?.setTransform(density, 0, 0, density, 0, 0);

    changeInk();
  }

  function changeInk(): void {
    if (!context) return;
    ink = inkFor(canvas, context, frame);
    draw();
  }

  function playIntro(): void {
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(Math.max(now - startedAt, 0) / INTRO_MS, 1);
      const reached = Math.round(INTRO_FIRST_STEPS + (STEPS - INTRO_FIRST_STEPS) * progress);

      drawPiece(drawnSteps, reached);
      drawnSteps = reached;

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  surface.addEventListener("pointerdown", (event) => {
    // A captured pointer would take the click away from a link.
    if (event.target instanceof Element && event.target.closest("a")) return;
    surface.setPointerCapture(event.pointerId);
  });

  surface.addEventListener("pointermove", (event) => {
    if (!surface.hasPointerCapture(event.pointerId)) return;

    view.turn += event.movementY * RADIANS_PER_PIXEL;
    view.lean += event.movementX * RADIANS_PER_PIXEL;
    requestDraw();
  });

  const stillPreferred = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!stillPreferred) drawnSteps = INTRO_FIRST_STEPS;

  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", changeInk);
  new ResizeObserver(resize).observe(canvas);
  if (!stillPreferred) playIntro();
}
