import { lastUnfinished, markWatched, readProgress } from "../player/progress";

/** Lights the open playlists on the orbit, or only the one that is pointed at. */
export function mountChooser(chooser: HTMLElement): void {
  const caption = chooser.querySelector<HTMLElement>("[data-caption]")!;
  const resume = chooser.querySelector<HTMLAnchorElement>("[data-resume]")!;
  const lists = [...chooser.querySelectorAll<HTMLDetailsElement>("[data-lights]")];
  const restingCaption = caption.textContent;

  function light(pointedAt?: string, stop?: Element | null): void {
    const open = lists.filter((list) => list.open).map((list) => list.dataset.lights);
    const lit = pointedAt ? [pointedAt] : open;

    for (const group of chooser.querySelectorAll<SVGElement>("[data-playlist]")) {
      group.classList.toggle("lit", lit.includes(group.dataset.playlist));
    }
    for (const list of lists) {
      list.classList.toggle("lit", list.dataset.lights === pointedAt);
    }
    for (const other of chooser.querySelectorAll("svg [data-talk]")) {
      other.classList.toggle("marked", other === stop);
    }
  }

  function follow(event: Event): void {
    const target = event.target as Element;
    const stop = target.closest<SVGAElement>("svg [data-talk]");
    const playlist =
      target.closest<HTMLElement>("[data-lights]")?.dataset.lights ??
      stop?.closest<SVGElement>("[data-playlist]")?.dataset.playlist;

    light(playlist, stop);
    caption.textContent = stop?.dataset.title ?? restingCaption;
  }

  /** An address can name a playlist, as in `/charlas/#universo`. */
  function openNamed(): void {
    const named = lists.find((list) => `#${list.id}` === location.hash);
    if (!named) return;

    for (const list of lists) list.open = list === named;
    named.scrollIntoView();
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

  chooser.addEventListener("pointerover", follow);
  chooser.addEventListener("pointerleave", () => light());
  chooser.addEventListener("focusin", follow);
  for (const list of lists) list.addEventListener("toggle", () => light());

  openNamed();
  light();
  markWatched();
  offerToResume();
}
