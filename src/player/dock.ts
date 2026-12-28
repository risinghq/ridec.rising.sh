/**
 * Keeps the video in a corner while the reader is away from its place.
 * Call the result when the video starts or stops being in use.
 */
export function mountDock(player: HTMLElement): (inUse: boolean) => void {
  const hide = player.querySelector<HTMLButtonElement>("[data-hide]")!;
  let used = false;
  let away = false;
  let hidden = false;

  function place(): void {
    player.toggleAttribute("data-docked", used && away && !hidden);
  }

  new IntersectionObserver(([entry]) => {
    away = !entry.isIntersecting;
    if (!away) hidden = false;
    place();
  }).observe(player);

  hide.addEventListener("click", () => {
    hidden = true;
    place();
  });

  return (inUse) => {
    used = inUse;
    place();
  };
}
