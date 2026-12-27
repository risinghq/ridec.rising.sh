import { resumeAt, saveProgress } from "./progress";
import { ENDED, loadYouTube, PAUSED, PLAYING, type YouTubePlayer } from "./youtube";

const SAVE_EVERY_MS = 5000;

/** "#ver" plays the talk, and "#ver-754" plays it from that second. */
const ASKS_TO_PLAY = /^#ver(?:-(\d+))?$/;

/** Turns the poster, a link to YouTube, into a player on the page. */
export function mountPlayer(element: HTMLElement): void {
  const { player: id = "", seconds, heading = "" } = element.dataset;
  const length = Number(seconds);

  const poster = element.querySelector<HTMLAnchorElement>("[data-play]")!;
  const label = element.querySelector<HTMLElement>("[data-label]")!;
  const nextCard = element.querySelector<HTMLElement>("[data-next]");
  let video: YouTubePlayer | undefined;
  let saving: number | undefined;
  /** Asked for while the player loads, so it could not go there yet. */
  let askedMeanwhile: number | undefined;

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
      if (nextCard) nextCard.hidden = true;
      saving = window.setInterval(save, SAVE_EVERY_MS);
    }
    if (state === PAUSED || state === ENDED) save();
    if (state === ENDED && nextCard) nextCard.hidden = false;
  }

  function showVideo(player: YouTubePlayer): void {
    video = player;

    const frame = player.getIframe();
    frame.title = `Video: ${heading}`;
    poster.remove();
    frame.focus({ preventScroll: true });

    if (askedMeanwhile !== undefined) player.seekTo(askedMeanwhile, true);
    player.playVideo();
  }

  async function load(start: number): Promise<void> {
    element.dataset.loading = "true";
    label.textContent = "Cargando el video";

    try {
      const { Player } = await loadYouTube();
      const slot = document.createElement("div");
      element.prepend(slot);

      new Player(slot, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, start },
        events: {
          onReady: ({ target }) => showVideo(target),
          onStateChange: ({ data }) => followState(data),
        },
      });
    } catch {
      location.assign(poster.href);
    }
  }

  function play(second?: number): void {
    if (video) {
      if (second !== undefined) video.seekTo(second, true);
      video.playVideo();
    } else if (element.dataset.loading) {
      askedMeanwhile = second;
    } else {
      void load(second ?? resumeAt(id, length));
    }
  }

  function playIfAsked(hash: string): boolean {
    const asked = ASKS_TO_PLAY.exec(hash);
    if (!asked) return false;

    play(asked[1] === undefined ? undefined : Number(asked[1]));
    return true;
  }

  function offerToResume(): void {
    const minute = Math.floor(resumeAt(id, length) / 60);
    if (minute > 0) label.textContent = `Seguir en el minuto ${minute}`;
  }

  poster.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    play();
  });

  element.querySelector("[data-again]")?.addEventListener("click", () => play(0));

  // Handled here and not by the hash, so the same moment can be played twice.
  document.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;

    const mark = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#ver-"]');
    if (mark && playIfAsked(mark.hash)) event.preventDefault();
  });

  window.addEventListener("pagehide", save);
  window.addEventListener("hashchange", () => playIfAsked(location.hash));

  offerToResume();
  playIfAsked(location.hash);
}
