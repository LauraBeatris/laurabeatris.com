/** Names the check on the subscribe form, so its proof only works there. */
export const SUBSCRIBE_CHECK = "subscribe";

// Has to come from this exact address: Cloudflare doesn't allow copies of it
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** How long to wait for an answer when nothing is being asked of the person. */
const PATIENCE_MS = 30 * 1000;
/** The narrowest the regular widget gets. */
const WIDGET_WIDTH = 300;

type Turnstile = {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let loading: Promise<Turnstile> | null = null;

/** Loads Turnstile the first time it's called. A failed load can be tried again. */
export function loadTurnstile() {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      loading = null;
      script.remove();
      reject(new CheckError("blocked"));
    };
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

export class CheckError extends Error {
  constructor(readonly reason: "failed" | "expired" | "blocked") {
    super(`The check for bots ${reason}`);
  }
}

/**
 * Checks that a person is there and resolves to the proof, which works once
 * and for five minutes. Most people never see anything. When Cloudflare isn't
 * sure, a checkbox shows up in the container and `onChallenge` is called.
 */
export async function checkPerson(
  container: HTMLElement,
  {
    siteKey,
    action,
    language,
    onChallenge,
  }: { siteKey: string; action: string; language: string; onChallenge: () => void },
) {
  let widgetId: string | undefined;
  let timer: number | undefined;

  try {
    return await new Promise<string>((resolve, reject) => {
      const stop = (reason: CheckError["reason"]) => reject(new CheckError(reason));
      timer = window.setTimeout(() => stop("blocked"), PATIENCE_MS);

      loadTurnstile().then((turnstile) => {
        // They left the page, or it took so long that they were told it failed
        if (!container.isConnected || timer === undefined) return;

        widgetId = turnstile.render(container, {
          sitekey: siteKey,
          action,
          language,
          theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
          size: container.clientWidth < WIDGET_WIDTH ? "compact" : "flexible",
          appearance: "interaction-only",
          "response-field": false,
          // Trying again is up to the person, who gets told what went wrong
          retry: "never",
          "refresh-expired": "never",
          "refresh-timeout": "never",
          callback: resolve,
          "before-interactive-callback": () => {
            // Now it waits on them, and Turnstile keeps the time
            window.clearTimeout(timer);
            onChallenge();
          },
          "timeout-callback": () => stop("expired"),
          "expired-callback": () => stop("expired"),
          "unsupported-callback": () => stop("blocked"),
          "error-callback": (code: unknown) => {
            // 200500 is its frame being blocked, and 1106xx is time running out
            const known = String(code);
            stop(
              known.startsWith("1106") ? "expired" : known === "200500" ? "blocked" : "failed",
            );
            return true;
          },
        });
      }).catch(reject);
    });
  } finally {
    window.clearTimeout(timer);
    timer = undefined;
    if (widgetId !== undefined) window.turnstile?.remove(widgetId);
  }
}
