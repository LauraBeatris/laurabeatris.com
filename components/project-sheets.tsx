"use client";

import Link from "next/link";
import { useState } from "react";
import { projects } from "@/content/projects";

/** The first three with a share card: the sheets need a picture to be sheets. */
const featured = projects.filter((p) => p.preview).slice(0, 3);

/** "Undertitle, Arca and Status for Slack." */
const names = `${featured
  .map((p) => p.name)
  .join(", ")
  .replace(/, ([^,]*)$/, " and $1")}.`;

/**
 * Three projects on the home page, dealt out as loose sheets of paper. Hovering
 * one picks it up and straightens it, and the line underneath names it; that
 * line swaps with no motion, the way a label would.
 */
export function ProjectSheets() {
  const [hovered, setHovered] = useState<string | null>(null);
  const shown = featured.find((p) => p.url === hovered);

  return (
    <section className="mt-14" aria-labelledby="on-the-side">
      {/* Written like the greeting: mono, sentence case, in ink. The link is
          quieter so the eye lands on the heading first */}
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="on-the-side" className="font-mono text-sm">
          Things I make on the side
        </h2>
        <Link
          href="/projects"
          className="-my-2.5 shrink-0 py-2.5 font-mono text-sm text-muted underline decoration-border decoration-1 underline-offset-4 transition-colors hover:text-foreground hover:decoration-accent active:text-foreground"
        >
          See all
        </Link>
      </div>

      <div className="sheets mt-6" onPointerLeave={() => setHovered(null)}>
        {featured.map((project) => (
          <a
            key={project.url}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="sheet-slot"
            aria-label={`${project.name}: ${project.description}`}
            onPointerEnter={() => setHovered(project.url)}
            onFocus={() => setHovered(project.url)}
            onBlur={() => setHovered(null)}
          >
            <span className="sheet">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.preview} alt="" decoding="async" />
            </span>
          </a>
        ))}
      </div>

      {/* Every caption is laid out in the same grid cell and only the current
          one is visible, so the cell is always as tall as the longest caption
          at this width. Hovering never changes the page's height: the home
          page is centred, and a caption that grew would move the sheets out
          from under the pointer. Swaps are instant, like a label */}
      <p className="mt-5 grid text-pretty leading-relaxed text-muted" aria-hidden>
        <span
          className={`[grid-area:1/1] ${shown ? "invisible" : ""}`}
        >
          {names}
        </span>
        {featured.map((project) => (
          <span
            key={project.url}
            className={`[grid-area:1/1] ${shown === project ? "" : "invisible"}`}
          >
            <span className="font-medium text-foreground">{project.name}</span>
            <span className="font-mono text-sm"> · {project.kind}</span>
            <br />
            {project.description}
          </span>
        ))}
      </p>
    </section>
  );
}
