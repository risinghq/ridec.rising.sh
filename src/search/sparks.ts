import { momentsOn } from "../lorenz/orbit";
import type { FoundTalk } from "./find";
import { clock, momentUrl } from "./moment";

/** How long the light takes to run along the orbit, in milliseconds. */
const SWEEP_MS = 900;

/** Draws a spark on the orbit for each passage that was found. */
export function sparksOn(layer: SVGGElement, stops: number): (talks: FoundTalk[]) => void {
  const pointAt = momentsOn(stops);

  function spark({ talk, passages }: FoundTalk): SVGAElement[] {
    return passages.map((passage) => {
      const second = talk.starts[passage];
      const [across, down] = pointAt(talk.stop, Math.min(second / talk.seconds, 1));

      const link = document.createElementNS("http://www.w3.org/2000/svg", "a");
      link.setAttribute("href", momentUrl(talk, second));
      link.setAttribute("tabindex", "-1");
      link.dataset.caption = `${talk.title}, minuto ${clock(second)}`;
      link.style.setProperty("--wait", `${Math.round((talk.stop / stops) * SWEEP_MS)}ms`);

      for (const name of ["target", "glow", "light"]) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("class", name);
        circle.setAttribute("cx", across.toFixed(2));
        circle.setAttribute("cy", down.toFixed(2));
        link.append(circle);
      }
      return link;
    });
  }

  return (talks) => layer.replaceChildren(...talks.flatMap(spark));
}
