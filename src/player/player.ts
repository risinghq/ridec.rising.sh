import type { Break } from "../data/talks";
import { mountDock } from "./dock";
import { resumeAt, saveProgress } from "./progress";
import { ENDED, isRefused, loadYouTube, PAUSED, PLAYING, type YouTubePlayer } from "./youtube";

const SAVE_EVERY_MS = 5000;
const TELL_EVERY_MS = 500;

/** "#ver" plays the talk, and "#ver-754" plays it from that second. */
const ASKS_TO_PLAY = /^#ver(?:-(\d+))?$/;

/** "?t=754" does the same in the addresses that search engines keep, which drop the hash. */
function secondInAddress(): number | undefined {
  const second = Number(new URLSearchParams(location.search).get("t"));
  return second > 0 ? second : undefined;
}

/** Turns the poster into a player on the page. */
export function mountPlayer(element: HTMLElement): void {
  const { player: id = "", seconds, start, breaks = "[]", heading = "" } = element.dataset;
  const length = Number(seconds);
  const talkStart = Number(start);
  const silences: Break[] = JSON.parse(breaks);

  const stage = element.querySelector<HTMLElement>("[data-stage]")!;
  const poster = element.querySelector<HTMLAnchorElement>("[data-play]")!;
  const label = element.querySelector<HTMLElement>("[data-label]")!;
  const nextCard = element.querySelector<HTMLElement>("[data-next]");
  const failed = element.querySelector<HTMLElement>("[data-failed]")!;
  const refused = element.querySelector<HTMLElement>("[data-refused]")!;
  const dock = mountDock(element);
  let video: YouTubePlayer | undefined;
  let saving: number | undefined;
  let telling: number | undefined;
  /** Asked for while the player loads, so it could not go there yet. */
  let askedMeanwhile: number | undefined;

  function save(): void {
    // YouTube reports 0 until the video starts, which would erase the saved minute.
    const reached = video?.getCurrentTime();
    if (!reached) return;

    saveProgress(id, reached, length);
    document.dispatchEvent(new Event("ridec:watched"));
  }

  function tellSecond(): void {
    const detail = video?.getCurrentTime() ?? 0;
    document.dispatchEvent(new CustomEvent("ridec:second", { detail }));
  }

  function skipSilence(): void {
    const second = video?.getCurrentTime() ?? 0;
    const silence = silences.find(({ from, to }) => second >= from && second < to);
    if (silence) video?.seekTo(silence.to, true);
  }

  function followSecond(): void {
    skipSilence();
    tellSecond();
  }

  function followState(state: number): void {
    window.clearInterval(saving);
    window.clearInterval(telling);

    if (state === PLAYING) {
      if (nextCard) nextCard.hidden = true;
      dock(true);
      followSecond();
      saving = window.setInterval(save, SAVE_EVERY_MS);
      telling = window.setInterval(followSecond, TELL_EVERY_MS);
    }
    if (state === PAUSED || state === ENDED) save();
    if (state === ENDED) {
      if (nextCard) nextCard.hidden = false;
      dock(false);
    }
  }

  function showVideo(player: YouTubePlayer): void {
    video = player;

    const frame = player.getIframe();
    const cameFromPoster = poster.contains(document.activeElement);
    frame.title = `Video: ${heading}`;
    poster.remove();
    if (cameFromPoster) frame.focus({ preventScroll: true });

    if (askedMeanwhile !== undefined) player.seekTo(askedMeanwhile, true);
    player.playVideo();
  }

  /** Leaves the player as it was before the video, so the next play loads it again. */
  function giveUp(): void {
    video?.getIframe().remove();
    video = undefined;
    askedMeanwhile = undefined;
    delete element.dataset.loading;

    failed.hidden = false;
    dock(false);
  }

  function followError(error: number): void {
    if (isRefused(error)) {
      refused.hidden = false;
      dock(false);
    } else {
      giveUp();
    }
  }

  async function load(start: number): Promise<void> {
    failed.hidden = true;
    element.dataset.loading = "true";
    label.textContent = "Cargando el video";
    dock(true);

    try {
      const { Player } = await loadYouTube();
      const slot = document.createElement("div");
      stage.prepend(slot);

      new Player(slot, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, start },
        events: {
          onReady: ({ target }) => showVideo(target),
          onStateChange: ({ data }) => followState(data),
          onError: ({ data }) => followError(data),
        },
      });
    } catch {
      giveUp();
    }
  }

  function whereToStart(): number {
    return Math.max(resumeAt(id, length), talkStart);
  }

  function play(second?: number): void {
    if (video) {
      if (second !== undefined) video.seekTo(second, true);
      video.playVideo();
    } else if (element.dataset.loading) {
      askedMeanwhile = second;
    } else {
      void load(second ?? whereToStart());
    }
  }

  function playIfAsked(hash: string): boolean {
    const asked = ASKS_TO_PLAY.exec(hash);
    if (!asked) return false;

    play(asked[1] === undefined ? undefined : Number(asked[1]));
    return true;
  }

  function offerToResume(): void {
    const second = whereToStart();
    const minute = Math.floor(second / 60);
    if (second > talkStart && minute > 0) label.textContent = `Seguir en el minuto ${minute}`;
  }

  poster.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    play();
  });

  element.querySelector("[data-retry]")!.addEventListener("click", () => play());
  element.querySelector("[data-again]")?.addEventListener("click", () => play(talkStart));

  // Handled here and not by the hash, so the same moment can be played twice.
  document.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;

    const mark = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#ver-"]');
    if (mark && playIfAsked(mark.hash)) event.preventDefault();
  });

  window.addEventListener("pagehide", save);
  window.addEventListener("hashchange", () => playIfAsked(location.hash));

  offerToResume();
  const second = secondInAddress();
  if (!playIfAsked(location.hash) && second !== undefined) play(second);
}
