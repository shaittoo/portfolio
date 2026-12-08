// Minimal loader and types for Spotify's iFrame API.
// Docs: https://developer.spotify.com/documentation/embeds/references/iframe-api

export type PlaybackUpdate = {
  data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number };
};

export type EmbedController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  destroy: () => void;
  addListener: (event: "ready" | "playback_update", cb: (e: PlaybackUpdate) => void) => void;
};

type IFrameAPI = {
  createController: (
    el: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: EmbedController) => void
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | null = null;

/** Loads the script once and resolves with the API. */
export function loadSpotifyApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    document.body.appendChild(s);
  });
  return apiPromise;
}

/** https://open.spotify.com/track/ID?si=... -> spotify:track:ID */
export function toUri(url: string) {
  const m = url.match(/track\/([A-Za-z0-9]+)/);
  return m ? `spotify:track:${m[1]}` : url;
}

/** Album art for a song, from Spotify's public oEmbed endpoint. */
export async function fetchArt(url: string): Promise<string | null> {
  try {
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { thumbnail_url?: string };
    return json.thumbnail_url ?? null;
  } catch {
    return null;
  }
}
