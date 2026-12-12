"use client";

import { useRef, useState } from "react";
import type { AnimationEvent, CSSProperties, PointerEvent } from "react";

type Phase = "perched" | "flying" | "away" | "returning";

/**
 * One continuous line, in CSS pixels from the word's top-left corner. It starts
 * straight under the word, its first dash level with the left edge of the R's stem
 * (not the box, which has a little side bearing). The plane perches on it with its
 * tail level with the left edge of the d, and takes off along the rest of the straight
 * stretch before the way out, traced from a pen sketch: up over a hump, down into
 * a valley and off to the top right.
 * The plane rides this exact path, so its trail can't drift out of sync.
 * The perch sits 10.64% along it (see `.plane` in globals.css).
 */
const FLIGHT_PATH =
  "M2.16 22.5C4.66 22.5 12.16 22.5 17.16 22.5C22.16 22.5 27.16 22.5 32.16 22.5C37.16 22.5 42.46 22.5 47.16 22.5C51.86 22.5 56.96 22.5 60.16 22.5C63.36 22.5 64.36 22.5 66.16 22.5C67.96 22.5 69.46 22.8 71.16 22.3C72.86 21.8 74.86 21.1 76.16 19.5C77.46 17.9 78.36 15.3 78.86 12.5C79.36 9.8 79.36 7.3 79.36 3C79.46 -1.3 77.56 -3.7 79.16 -13C80.76 -22.3 82.66 -41.3 89.16 -53C95.66 -64.7 109.16 -75.7 118.16 -83C127.16 -90.3 133.96 -95.8 143.16 -97C152.36 -98.3 163.46 -97.2 173.16 -90.5C182.86 -83.8 191.96 -66.2 201.16 -57C210.36 -47.8 219.96 -37.4 228.16 -35.5C236.46 -33.6 243.56 -40.3 250.66 -45.5C257.76 -50.8 263.96 -58.7 270.66 -67C277.36 -75.3 283.06 -84.2 290.66 -95.5C298.26 -106.8 306.26 -121.3 316.16 -135C326.06 -148.8 344.46 -170.8 350.16 -178";

const FLIGHT_LENGTH = 522.2;
const PERCH_DISTANCE = 55.56;
const TRAIL_MASK_ID = "resend-plane-trail";

/**
 * Dashes stay small around the word, then lengthen and thicken on the way out.
 * One stroke can't change width, so each width gets its own layer of the path.
 */
function buildTrailLayers() {
  const round = (value: number) => Math.round(value * 10) / 10;
  const dashes: { start: number; length: number; width: number }[] = [];
  let start = 0;

  while (start < FLIGHT_LENGTH) {
    const isResting = start < PERCH_DISTANCE;
    const progress = isResting
      ? 0
      : (start - PERCH_DISTANCE) / (FLIGHT_LENGTH - PERCH_DISTANCE);
    const length = round(isResting ? 3.5 : 4 + 9 * progress);
    const gap = round(isResting ? 3.5 : 4 + 5 * progress);
    const width = isResting ? 1 : Math.round((1.25 + progress) * 4) / 4;
    dashes.push({ start, length, width });
    start = round(start + length + gap);
  }

  return [...new Set(dashes.map((dash) => dash.width))].map((width) => {
    const layer = dashes.filter((dash) => dash.width === width);
    const pattern = layer.flatMap((dash, index) => {
      const next = layer[index + 1];
      return [
        dash.length,
        next ? round(next.start - dash.start - dash.length) : FLIGHT_LENGTH,
      ];
    });
    const total = round(pattern.reduce((sum, value) => sum + value, 0));
    // The long final gap holds the layer back until its first dash.
    return { width, dashArray: pattern.join(" "), dashOffset: round(total - layer[0].start) };
  });
}

const TRAIL_LAYERS = buildTrailLayers();

/** The takeoff burst, in pixels from the perch. */
const SPARKLES = [
  { x: -8, y: 13, size: 9, delayMs: 0, spin: 70 },
  { x: 19, y: -10, size: 8, delayMs: 25, spin: -80 },
  { x: 15, y: 10, size: 6, delayMs: 40, spin: -60 },
  { x: 6, y: 17, size: 4, delayMs: 55, spin: -45 },
  { x: -19, y: 11, size: 5, delayMs: 70, spin: 90 },
  { x: 26, y: 1, size: 6, delayMs: 90, spin: 60 },
];

export function ResendLink() {
  const [phase, setPhase] = useState<Phase>("perched");
  const isHovering = useRef(false);

  function handlePointerEnter(event: PointerEvent<HTMLAnchorElement>) {
    // A tap also fires pointerenter, right before the link opens.
    if (event.pointerType === "touch") return;
    isHovering.current = true;

    if (phase !== "perched") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPhase("flying");
  }

  function handlePointerLeave() {
    isHovering.current = false;
    if (phase === "away") setPhase("returning");
  }

  function handleAnimationEnd(event: AnimationEvent<HTMLAnchorElement>) {
    if (event.animationName === "plane-trail-erase") {
      // A flight always finishes. It only comes back once the pointer is gone.
      setPhase(isHovering.current ? "away" : "returning");
    }
    if (event.animationName === "plane-return") {
      // Hovered again while landing: don't swallow it, take off once it lands.
      setPhase(isHovering.current ? "flying" : "perched");
    }
  }

  return (
    <a
      href="https://resend.com"
      target="_blank"
      rel="noopener noreferrer"
      data-plane={phase}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onAnimationEnd={handleAnimationEnd}
      className="relative font-normal text-foreground"
    >
      <svg
        aria-hidden="true"
        fill="none"
        className="pointer-events-none absolute left-0 top-0 size-px overflow-visible text-accent"
      >
        <defs>
          <mask
            id={TRAIL_MASK_ID}
            maskUnits="userSpaceOnUse"
            x="-30"
            y="-200"
            width="420"
            height="250"
          >
            <path
              d={FLIGHT_PATH}
              pathLength={1}
              stroke="white"
              strokeWidth="4"
              className="plane-trail-reveal"
            />
            <path
              d={FLIGHT_PATH}
              pathLength={1}
              stroke="black"
              strokeWidth="5"
              className="plane-trail-erase"
            />
          </mask>
        </defs>
        <g
          mask={`url(#${TRAIL_MASK_ID})`}
          stroke="currentColor"
          strokeLinecap="round"
          className="plane-trail"
        >
          {TRAIL_LAYERS.map((layer) => (
            <path
              key={layer.width}
              d={FLIGHT_PATH}
              strokeWidth={layer.width}
              strokeDasharray={layer.dashArray}
              strokeDashoffset={layer.dashOffset}
            />
          ))}
        </g>
      </svg>

      <span className="paper-word">Resend</span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[57.72px] top-[22.5px] text-foreground"
      >
        {SPARKLES.map((sparkle) => (
          <Sparkle key={`${sparkle.x},${sparkle.y}`} {...sparkle} />
        ))}
      </span>

      <span
        aria-hidden="true"
        className="plane-shadow pointer-events-none absolute left-0 top-0 block h-6 w-[30px]"
        style={{ offsetPath: `path("${FLIGHT_PATH}")` }}
      >
        <svg viewBox="0 0 20 16" fill="currentColor" className="plane-shadow-body block size-full">
          <path d="M19.6 8L0.8 0.8L3.2 4.4L5.2 8L3.2 11.6L0.8 15.2Z" />
        </svg>
      </span>

      <span
        aria-hidden="true"
        className="plane absolute left-0 top-0 block h-6 w-[30px]"
        style={{ offsetPath: `path("${FLIGHT_PATH}")` }}
      >
        <span className="plane-body block size-full">
          {/* Real folds in 3D, pointing along +x: a keel, then two creased wings. */}
          <span className="plane-model block size-full">
            <PlaneFace id="keel-left" d="M19.6 8L5.2 8L6 12.8Z" from="--paper-400" to="--paper-500" className="plane-keel-left" />
            <PlaneFace id="keel-right" d="M19.6 8L5.2 8L6 12.8Z" from="--paper-300" to="--paper-400" className="plane-keel-right" />
            <span className="plane-wing plane-wing-left">
              <PlaneFace id="left-inner" d="M19.6 8L3.2 4.4L5.2 8Z" from="--paper-100" to="--paper-300" />
              <PlaneFace id="left-outer" d="M19.6 8L0.8 0.8L3.2 4.4Z" from="--paper-50" to="--paper-200" className="plane-flap-left" />
            </span>
            <span className="plane-wing plane-wing-right">
              <PlaneFace id="right-inner" d="M19.6 8L3.2 11.6L5.2 8Z" from="--paper-300" to="--paper-200" />
              <PlaneFace id="right-outer" d="M19.6 8L0.8 15.2L3.2 11.6Z" from="--paper-200" to="--paper-100" className="plane-flap-right" />
            </span>
          </span>
        </span>
      </span>
    </a>
  );
}

function Sparkle({
  x,
  y,
  size,
  delayMs,
  spin,
}: {
  x: number;
  y: number;
  size: number;
  delayMs: number;
  spin: number;
}) {
  const style = {
    "--sparkle-x": `${x}px`,
    "--sparkle-y": `${y}px`,
    "--sparkle-spin": `${spin}deg`,
    "--sparkle-delay": `${delayMs}ms`,
    width: size,
    height: size,
    left: -size / 2,
    top: -size / 2,
  } as CSSProperties;

  return (
    <span className="plane-sparkle absolute block" style={style}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="plane-twinkle block size-full">
        <path d="M12 0C12.8 7.5 16.5 11.2 24 12C16.5 12.8 12.8 16.5 12 24C11.2 16.5 7.5 12.8 0 12C7.5 11.2 11.2 7.5 12 0Z" />
      </svg>
    </span>
  );
}

function PlaneFace({
  id,
  d,
  from,
  to,
  className = "",
}: {
  id: string;
  d: string;
  from: string;
  to: string;
  className?: string;
}) {
  const gradientId = `plane-paper-${id}`;

  return (
    <svg viewBox="0 0 20 16" className={`plane-face ${className}`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: `var(${from})` }} />
          <stop offset="1" style={{ stopColor: `var(${to})` }} />
        </linearGradient>
      </defs>
      <path
        d={d}
        fill={`url(#${gradientId})`}
        stroke="var(--paper-edge)"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
