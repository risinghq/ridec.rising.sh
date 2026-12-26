import { resumeAt, saveProgress } from "./progress";
import { ENDED, loadYouTube, PAUSED, PLAYING, type YouTubePlayer } from "./youtube";

const SAVE_EVERY_MS = 5000;

/** Turns the poster, a link to YouTube, into a player on the page. */
export function mountPlayer(element: HTMLElement): void {
  const { player: id = "", seconds, heading = "" } = element.dataset;
  const length = Number(seconds);

  const poster = element.querySelector<HTMLAnchorElement>("[data-play]")!;
  const label = element.querySelector<HTMLElement>("[data-label]")!;
  const nextCard = element.querySelector<HTMLElement>("[data-next]")!;
  let video: YouTubePlayer | undefined;
  let saving: number | undefined;

  function save(): void {
    // YouTube reports 0 until the video starts, which would erase the saved minute.
    const reached = video?.getCurrentTime();
    if (!reached) return;

    saveProgress(id, reached, length);
    document.dispatchEvent(new Event("ridec:watched"));
  }

  function followState(state: number): void {
    window.clearInterval(saving);

    if (state === PLAYING) {
      nextCard.hidden = true;
      saving = window.setInterval(save, SAVE_EVERY_MS);
    }
    if (state === PAUSED || state === ENDED) save();
    if (state === ENDED) nextCard.hidden = false;
  }

  function showVideo(player: YouTubePlayer): void {
    video = player;

    const frame = player.getIframe();
    frame.title = `Video: ${heading}`;
    poster.remove();
    frame.focus();
    player.playVideo();
  }

  async function play(): Promise<void> {
    if (element.dataset.loading) return;
    element.dataset.loading = "true";
    label.textContent = "Cargando el video";

    try {
      const { Player } = await loadYouTube();
      const slot = document.createElement("div");
      element.prepend(slot);

      new Player(slot, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: resumeAt(id, length) },
        events: {
          onReady: ({ target }) => showVideo(target),
          onStateChange: ({ data }) => followState(data),
        },
      });
    } catch {
      location.assign(poster.href);
    }
  }

  function offerToResume(): void {
    const minute = Math.floor(resumeAt(id, length) / 60);
    if (minute > 0) label.textContent = `Seguir en el minuto ${minute}`;
  }

  poster.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    void play();
  });

  element.querySelector("[data-again]")?.addEventListener("click", () => {
    nextCard.hidden = true;
    video?.seekTo(0, true);
    video?.playVideo();
  });

  function playIfAsked(): void {
    if (location.hash === "#ver") void play();
  }

  window.addEventListener("pagehide", save);
  window.addEventListener("hashchange", playIfAsked);

  offerToResume();
  playIfAsked();
}
