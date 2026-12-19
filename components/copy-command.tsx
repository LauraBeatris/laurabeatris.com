"use client";

import { Fragment, useEffect, useRef, useState } from "react";

/** How long the check stays before the copy icon comes back. */
const COPIED_MS = 1600;

/**
 * A terminal command with a button that copies it. The command itself stays
 * selectable, and when the browser won't allow copying it gets selected
 * instead, so the next ⌘C works.
 */
export function CopyCommand({
  command,
  label,
}: {
  command: string;
  /** Names the button for screen readers: "Copy the install command". */
  label: string;
}) {
  const [copied, setCopied] = useState(false);
  const code = useRef<HTMLElement>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      return;
    }
    // Pressing again while the check is up keeps it up, for the full time
    window.clearTimeout(timer.current);
    setCopied(true);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <div className="flex items-start gap-2 rounded-xl border border-border py-2 pl-4 pr-2">
      <code
        ref={code}
        translate="no"
        className="min-w-0 flex-1 py-1.5 font-mono text-[13px] leading-5 [overflow-wrap:anywhere]"
      >
        {/* Wraps between words only: a browser would otherwise split "--skill"
            after its dashes. A word wider than the box still breaks */}
        {command.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="inline-block max-w-full">{word}</span>
          </Fragment>
        ))}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className="ask-swap ask-hit relative h-8 w-8 shrink-0 rounded-lg text-muted transition-[color,transform] duration-150 ease-[var(--ease-out)] hover:text-foreground active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Icon shown={!copied}>
          <rect x="9" y="9" width="12" height="12" rx="2.5" />
          <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
        </Icon>
        <Icon shown={copied}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </Icon>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}

function Icon({
  shown,
  children,
}: {
  shown: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      data-shown={shown}
      className="absolute inset-0 flex items-center justify-center"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </span>
  );
}
