"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

/**
 * Photos and videos from the Sri Lanka trip: a strip you can swipe through,
 * where videos play silently as they come into view, and a full-screen viewer
 * (a native <dialog>, so focus and Escape come for free) with sound.
 */

type Item = {
  name: string;
  width: number;
  height: number;
  video?: boolean;
  alt: { en: string; "pt-br": string };
};

const DIR = "/blog-photos/sri-lanka";

const ITEMS: Item[] = [
  { name: "surfboards-under-palms", width: 900, height: 1600, alt: { en: "Surfboards racked under the palm trees by the beach", "pt-br": "Pranchas de surf encostadas sob os coqueiros na praia" } },
  { name: "catching-waves", width: 1280, height: 720, video: true, alt: { en: "Video: catching a wave", "pt-br": "Vídeo: pegando onda" } },
  { name: "havaianas-in-sand", width: 1200, height: 1600, alt: { en: "My Havaianas in the sand", "pt-br": "Minhas Havaianas na areia" } },
  { name: "bay-and-palms", width: 1200, height: 1600, alt: { en: "A small bay under tall, windblown palms", "pt-br": "Uma pequena baía sob coqueiros altos ao vento" } },
  { name: "tuk-tuk-ride", width: 720, height: 1280, video: true, alt: { en: "Video: riding in a tuk-tuk", "pt-br": "Vídeo: andando de tuk-tuk" } },
  { name: "green-tuk-tuk", width: 900, height: 1600, alt: { en: "A green tuk-tuk passing a red-roofed house", "pt-br": "Um tuk-tuk verde passando por uma casa de telhado vermelho" } },
  { name: "coast-from-a-tuk-tuk", width: 900, height: 1600, alt: { en: "The coast seen from inside a tuk-tuk", "pt-br": "A costa vista de dentro de um tuk-tuk" } },
  { name: "umbrella-and-waves", width: 900, height: 1600, alt: { en: "Waves breaking, seen from under a beach umbrella", "pt-br": "Ondas quebrando, vistas debaixo de um guarda-sol" } },
  { name: "balcony-ocean", width: 720, height: 1280, video: true, alt: { en: "Video: the ocean from a balcony", "pt-br": "Vídeo: o mar visto de uma varanda" } },
  { name: "window-to-the-sea", width: 900, height: 1600, alt: { en: "A window opening onto trees and the sea", "pt-br": "Uma janela aberta para as árvores e o mar" } },
  { name: "boards-by-the-path", width: 1600, height: 900, alt: { en: "Boards leaning by a path down to the beach", "pt-br": "Pranchas encostadas perto do caminho para a praia" } },
];

const COPY = {
  en: {
    count: `${ITEMS.filter((i) => !i.video).length} photos, ${ITEMS.filter((i) => i.video).length} videos`,
    hint: "Tap one to open it.",
    open: (alt: string) => `Open: ${alt}`,
    previous: "Previous",
    next: "Next",
    close: "Close",
    scrollBack: "Scroll back",
    scrollOn: "Scroll on",
  },
  "pt-br": {
    count: `${ITEMS.filter((i) => !i.video).length} fotos, ${ITEMS.filter((i) => i.video).length} vídeos`,
    hint: "Toque para abrir.",
    open: (alt: string) => `Abrir: ${alt}`,
    previous: "Anterior",
    next: "Próximo",
    close: "Fechar",
    scrollBack: "Voltar",
    scrollOn: "Avançar",
  },
} as const;

type Lang = keyof typeof COPY;

/** Plays muted while mostly on screen, and only for people who don't mind motion. */
function StripVideo({ item, lang }: { item: Item; lang: Lang }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.6 },
    );
    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={`${DIR}/${item.name}.mp4`}
      poster={`${DIR}/${item.name}.jpg`}
      aria-label={item.alt[lang]}
      muted
      loop
      playsInline
      preload="none"
      className="h-full w-full object-cover"
    />
  );
}

function PlayBadge() {
  return (
    <span className="pointer-events-none absolute bottom-2 left-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
      <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true">
        <path d="M1 1.2v7.6a.5.5 0 0 0 .76.43l6.1-3.8a.5.5 0 0 0 0-.86L1.76.77A.5.5 0 0 0 1 1.2Z" fill="currentColor" />
      </svg>
    </span>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === "left" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
    </svg>
  );
}

const roundButton =
  "inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted transition-[color,transform] duration-[160ms] ease-[var(--ease-out)] hover:text-foreground active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40";

export function SriLankaGallery({ lang = "en" }: { lang?: Lang }) {
  const copy = COPY[lang];
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = useCallback((index: number) => {
    setOpen(index);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const step = useCallback(
    (delta: number) => setOpen((index) => (index === null ? index : (index + delta + ITEMS.length) % ITEMS.length)),
    [],
  );

  useEffect(() => {
    if (open === null) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  function scrollStrip(direction: number) {
    const el = strip.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  }

  function onSwipeEnd(event: PointerEvent) {
    if (swipeStart.current === null) return;
    const dx = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }

  const current = open === null ? null : ITEMS[open];

  return (
    <figure className="my-8">
      <div
        ref={strip}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ITEMS.map((item, index) => (
          <button
            key={item.name}
            type="button"
            onClick={() => show(index)}
            aria-label={copy.open(item.alt[lang])}
            className="relative h-64 shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-border/40 transition-transform duration-[160ms] ease-[var(--ease-out)] active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-72"
            style={{ aspectRatio: `${item.width} / ${item.height}` }}
          >
            {item.video ? (
              <>
                <StripVideo item={item} lang={lang} />
                <PlayBadge />
              </>
            ) : (
              <Image
                src={`${DIR}/${item.name}.jpg`}
                alt={item.alt[lang]}
                width={item.width}
                height={item.height}
                sizes="(min-width: 640px) 288px, 256px"
                className="h-full w-full object-cover"
              />
            )}
          </button>
        ))}
      </div>

      <figcaption className="mt-4 flex items-center justify-between gap-4 font-mono text-sm text-muted">
        <span>
          {copy.count}. {copy.hint}
        </span>
        <span className="flex shrink-0 gap-2">
          <button type="button" onClick={() => scrollStrip(-1)} aria-label={copy.scrollBack} className={roundButton}>
            <Arrow direction="left" />
          </button>
          <button type="button" onClick={() => scrollStrip(1)} aria-label={copy.scrollOn} className={roundButton}>
            <Arrow direction="right" />
          </button>
        </span>
      </figcaption>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(event) => {
          // A click on the backdrop itself, not on the photo or the buttons
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-black/90 backdrop:backdrop-blur-sm open:flex open:flex-col"
      >
        {current && open !== null ? (
          <>
            <div className="flex items-center justify-between px-4 pt-4 font-mono text-sm text-white/70">
              <span aria-live="polite">
                {open + 1} / {ITEMS.length}
              </span>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label={copy.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div
              className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-4 py-4 sm:px-16"
              onPointerDown={(event) => (swipeStart.current = event.clientX)}
              onPointerUp={onSwipeEnd}
              onPointerCancel={() => (swipeStart.current = null)}
              onClick={(event) => {
                if (event.target === event.currentTarget) dialog.current?.close();
              }}
            >
              {current.video ? (
                <video
                  key={current.name}
                  src={`${DIR}/${current.name}.mp4`}
                  poster={`${DIR}/${current.name}.jpg`}
                  aria-label={current.alt[lang]}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full rounded-lg"
                />
              ) : (
                <Image
                  key={current.name}
                  src={`${DIR}/${current.name}.jpg`}
                  alt={current.alt[lang]}
                  width={current.width}
                  height={current.height}
                  sizes="100vw"
                  className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
                />
              )}

              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={copy.previous}
                className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:inline-flex"
              >
                <Arrow direction="left" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={copy.next}
                className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:inline-flex"
              >
                <Arrow direction="right" />
              </button>
            </div>

            <p className="px-4 pb-6 text-center text-sm text-white/70">{current.alt[lang]}</p>
          </>
        ) : null}
      </dialog>
    </figure>
  );
}
