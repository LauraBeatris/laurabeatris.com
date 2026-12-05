"use client";

import { useState } from "react";

/**
 * A small player for a Grand Chase song. Nothing from YouTube loads until the
 * reader presses play, so the page stays light and no one is tracked for just
 * scrolling past. Then the YouTube player takes the card's place, visible, as
 * YouTube asks of embeds.
 */

const VIDEO_ID = "672_TEVX8f4";

const COPY = {
  en: {
    label: "Soundtrack",
    title: "Grand Chase OST",
    play: "Play the Grand Chase soundtrack",
    source: "Plays from YouTube",
  },
  "pt-br": {
    label: "Trilha sonora",
    title: "Trilha do Grand Chase",
    play: "Tocar a trilha do Grand Chase",
    source: "Toca pelo YouTube",
  },
} as const;

export function GrandChaseTrack({ lang = "en" }: { lang?: keyof typeof COPY }) {
  const copy = COPY[lang];
  const [playing, setPlaying] = useState(false);

  return (
    <div className="-mt-4 mb-8">
      {playing ? (
        <div className="mx-auto aspect-video w-full max-w-md overflow-hidden rounded-xl border border-border bg-border/40">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1`}
            title={copy.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={copy.play}
          className="group mx-auto flex w-full max-w-md items-center gap-4 rounded-xl border border-border px-4 py-3 text-left transition-colors hover:bg-border/40 active:bg-border/60"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform group-active:scale-95">
            <svg viewBox="0 0 16 16" aria-hidden className="ml-0.5 size-4 fill-current">
              <path d="M4 2.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 4 2.5Z" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-xs uppercase tracking-wide text-muted">
              {copy.label}
            </span>
            <span className="block truncate font-medium">{copy.title}</span>
          </span>
          <span className="hidden shrink-0 font-mono text-xs text-muted sm:block">{copy.source}</span>
        </button>
      )}
    </div>
  );
}
