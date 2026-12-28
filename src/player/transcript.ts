/** Marks the passage that is playing and opens its chapter. */
export function mountTranscript(section: HTMLElement): void {
  const passages = [...section.querySelectorAll<HTMLElement>("[data-second]")];
  const chapters = [...section.querySelectorAll("details")];
  const openAll = section.querySelector<HTMLButtonElement>("[data-open-all]");
  let playing: HTMLElement | undefined;

  function follow(second: number): void {
    const now = passages.findLast((passage) => Number(passage.dataset.second) <= second);
    if (now === playing) return;

    // Only a new chapter opens, so one that the reader closed stays closed.
    const chapter = now?.closest("details");
    const chapterBefore = playing?.closest("details");
    if (chapter && chapter !== chapterBefore) chapter.open = true;

    chapterBefore?.removeAttribute("data-playing");
    chapter?.setAttribute("data-playing", "");

    playing?.removeAttribute("data-now");
    now?.setAttribute("data-now", "");
    playing = now;
  }

  function nameButton(): void {
    if (!openAll) return;
    const allOpen = chapters.every((chapter) => chapter.open);
    openAll.textContent = allOpen ? "Cerrar todo el texto" : "Abrir todo el texto";
  }

  openAll?.addEventListener("click", () => {
    const open = !chapters.every((chapter) => chapter.open);
    for (const chapter of chapters) chapter.open = open;
  });

  for (const chapter of chapters) chapter.addEventListener("toggle", nameButton);

  document.addEventListener("ridec:second", (event) => follow(event.detail));
}
