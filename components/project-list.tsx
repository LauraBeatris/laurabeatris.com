"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";

/** The card's width in px. Its height follows the 1200×630 share-card shape. */
const CARD_WIDTH = 288;
const CARD_HEIGHT = Math.round((CARD_WIDTH * 630) / 1200);
/**
 * Gap between the pointer and the card. The card rides above the pointer, over
 * the row before, so it never hides the line being read.
 */
const OFFSET_Y = 20;
/** Gap kept between the card and the window's edge. */
const EDGE = 16;
/** A soft spring: trails the pointer a little, never overshoots enough to see. */
const STIFFNESS = 320;
const DAMPING = 32;

/**
 * The projects, one row each. With a mouse, hovering a row brings its share
 * card up just above the pointer, and the card follows on a spring. Moving from
 * row to row swaps the picture in place instead of replaying the entrance,
 * the way a second tooltip opens instantly. Phones get the plain list.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<string | null>(null);
  // The last picture shown, kept while the card fades out so it doesn't go
  // blank on its way away
  const [picture, setPicture] = useState<string | null>(null);
  const [canPreview, setCanPreview] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const motion = useRef({
    target: { x: 0, y: 0 },
    position: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    frame: 0,
    last: 0,
    placed: false,
    reduced: false,
  });

  useEffect(() => {
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setCanPreview(pointer.matches);
      motion.current.reduced = reduced.matches;
    };
    sync();
    pointer.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      pointer.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      cancelAnimationFrame(motion.current.frame);
    };
  }, []);

  // Fetch every card up front so the first hover, and every swap, is instant
  useEffect(() => {
    if (!canPreview) return;
    for (const { preview } of projects) {
      if (preview) new Image().src = preview;
    }
  }, [canPreview, projects]);

  function paint() {
    const { position } = motion.current;
    // Straight onto the element: no state, no re-render, no inherited variable
    if (card.current) {
      card.current.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
    }
  }

  function step(now: number) {
    const m = motion.current;
    // Capped so a frame after a stall can't fling the card across the page
    const dt = Math.min((now - m.last) / 1000, 1 / 30);
    m.last = now;

    let moving = false;
    for (const axis of ["x", "y"] as const) {
      const pull = (m.target[axis] - m.position[axis]) * STIFFNESS;
      m.velocity[axis] += (pull - m.velocity[axis] * DAMPING) * dt;
      m.position[axis] += m.velocity[axis] * dt;
      if (
        Math.abs(m.target[axis] - m.position[axis]) > 0.1 ||
        Math.abs(m.velocity[axis]) > 0.1
      ) {
        moving = true;
      }
    }
    paint();
    m.frame = moving ? requestAnimationFrame(step) : 0;
  }

  function follow(event: React.PointerEvent) {
    const m = motion.current;
    // Centred above the pointer, kept inside the window left and right;
    // dropped below it only when there's no room above
    m.target.x = Math.min(
      Math.max(event.clientX - CARD_WIDTH / 2, EDGE),
      window.innerWidth - CARD_WIDTH - EDGE,
    );
    const above = event.clientY - OFFSET_Y - CARD_HEIGHT >= EDGE;
    m.target.y = above
      ? event.clientY - OFFSET_Y - CARD_HEIGHT
      : event.clientY + OFFSET_Y;
    // Grows out of the side nearest the pointer
    card.current?.setAttribute("data-side", above ? "above" : "below");

    // The first time in, and always with reduced motion, it appears where it
    // belongs: only the following is springy, never the arrival
    if (!m.placed || m.reduced) {
      m.position = { ...m.target };
      m.velocity = { x: 0, y: 0 };
      m.placed = true;
      paint();
      return;
    }
    if (!m.frame) {
      m.last = performance.now();
      m.frame = requestAnimationFrame(step);
    }
  }

  function leave() {
    setActive(null);
    motion.current.placed = false;
  }

  const open = Boolean(projects.find((p) => p.url === active)?.preview);

  return (
    <>
      <ul className="flex flex-col" onPointerLeave={leave}>
        {projects.map((project) => (
          <li key={project.url} className="border-t border-border">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-baseline justify-between gap-6 py-5"
              onPointerEnter={(event) => {
                if (!canPreview) return;
                setActive(project.url);
                if (project.preview) setPicture(project.preview);
                follow(event);
              }}
              onPointerMove={canPreview ? follow : undefined}
            >
              <span className="min-w-0">
                <span className="text-pretty text-lg font-medium underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-accent group-active:decoration-accent">
                  {project.name}
                </span>
                <span className="mt-1 block text-pretty text-muted">
                  {project.description}
                </span>
              </span>
              <span className="shrink-0 font-mono text-sm text-muted">
                {project.kind}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {canPreview && (
        <div
          ref={card}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-50"
          style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
        >
          <div className="project-preview" data-open={open ? "" : undefined}>
            {projects.map(
              ({ url, preview }) =>
                preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={preview}
                    alt=""
                    decoding="async"
                    data-shown={preview === picture ? "" : undefined}
                  />
                ),
            )}
          </div>
        </div>
      )}
    </>
  );
}
