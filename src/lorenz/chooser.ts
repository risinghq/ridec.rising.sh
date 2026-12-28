import { lastUnfinished, markWatched, readProgress } from "../player/progress";

/** Lights the playlist or the talk that is pointed at, in the list and on the orbit. */
export function mountChooser(chooser: HTMLElement): void {
  const caption = chooser.querySelector<HTMLElement>("[data-caption]")!;
  const resume = chooser.querySelector<HTMLAnchorElement>("[data-resume]")!;
  const restingCaption = caption.textContent;

  function light(event: Event): void {
    const target = event.target as Element;
    const stop = target.closest<SVGAElement>("svg [data-talk]");
    const playlist =
      target.closest<HTMLElement>("[data-lights]")?.dataset.lights ??
      stop?.closest<SVGElement>("[data-playlist]")?.dataset.playlist;

    for (const group of chooser.querySelectorAll<SVGElement>("[data-playlist]")) {
      group.classList.toggle("lit", group.dataset.playlist === playlist);
    }
    for (const link of chooser.querySelectorAll<HTMLElement>("[data-lights]")) {
      link.classList.toggle("lit", link.dataset.lights === playlist);
    }
    for (const other of chooser.querySelectorAll("svg [data-talk]")) {
      other.classList.toggle("marked", other === stop);
    }

    caption.textContent = stop?.dataset.title ?? restingCaption;
  }

  function offerToResume(): void {
    const id = lastUnfinished();
    const stop = chooser.querySelector<SVGAElement>(`svg [data-talk="${id}"]`);
    if (!id || !stop) return;

    const minute = Math.floor(readProgress()[id].seconds / 60);
    resume.href = `${stop.getAttribute("href")}#ver`;
    resume.textContent = `Seguir con «${stop.dataset.title}», minuto ${minute}`;
    resume.hidden = false;
  }

  chooser.addEventListener("pointerover", light);
  chooser.addEventListener("focusin", light);

  markWatched();
  offerToResume();
}
