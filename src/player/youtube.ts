/** The part of YouTube's IFrame API that the player uses. */
export type YouTubePlayer = {
  getCurrentTime(): number;
  playVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getIframe(): HTMLIFrameElement;
};

type PlayerOptions = {
  videoId: string;
  host: string;
  playerVars: Record<string, string | number>;
  events: {
    onReady(event: { target: YouTubePlayer }): void;
    onStateChange(event: { data: number }): void;
    onError(event: { data: number }): void;
  };
};

type YouTubeApi = {
  Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const ENDED = 0;
export const PLAYING = 1;
export const PAUSED = 2;

const GONE = 100;
const EMBEDDING_OFF = [101, 150];

/** Whether the video can play on no site but YouTube, so that a retry is useless. */
export function isRefused(error: number): boolean {
  return error === GONE || EMBEDDING_OFF.includes(error);
}

/** Loads YouTube's script. Call it only after someone asks for a video. */
export function loadYouTube(): Promise<YouTubeApi> {
  return new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => reject(new Error("YouTube's player did not load"));
    document.head.append(script);
  });
}
