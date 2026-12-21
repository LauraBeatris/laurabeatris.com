"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { isEmailAddress, MAX_EMAIL_LENGTH } from "@/lib/contact";
import { LANGUAGES, type Language } from "@/lib/languages";
import { CheckError, checkPerson, loadTurnstile, SUBSCRIBE_CHECK } from "@/lib/turnstile-widget";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Problem =
  | "invalid"
  | "tooMany"
  | "failed"
  | "checkFailed"
  | "checkExpired"
  | "checkBlocked";

const COPY: Record<
  Language,
  {
    title: string;
    description: string;
    label: string;
    placeholder: string;
    action: string;
    checking: string;
    challenge: string;
    sending: string;
    sent: string;
  } & Record<Problem, string>
> = {
  en: {
    title: "Get the next post by email",
    description: "I'll write to you when a new one is out, and only then.",
    label: "Your email",
    placeholder: "you@example.com",
    action: "Subscribe",
    checking: "Checking…",
    challenge: "Show me you're a person, and I'll send you an email to confirm.",
    sending: "Sending…",
    sent: "Almost there. Open the email I just sent you and confirm.",
    invalid: "That email address doesn't look right.",
    tooMany: "That's a lot of tries. Give it a few minutes.",
    failed: "That didn't go through. Try again in a bit.",
    checkFailed: "I couldn't tell if you're a person. Try once more.",
    checkExpired: "The check that you're a person expired. Try once more.",
    checkBlocked:
      "The check that you're a person didn't load. If you use a content blocker, pause it for this page and try again.",
  },
  "pt-br": {
    title: "Receba o próximo post por email",
    description: "Eu te escrevo quando sair um novo, e só nessa hora.",
    label: "Seu email",
    placeholder: "voce@exemplo.com",
    action: "Inscrever",
    checking: "Verificando…",
    challenge: "Me mostre que você é uma pessoa e eu te mando um email para confirmar.",
    sending: "Enviando…",
    sent: "Quase lá. Abra o email que acabei de te mandar e confirme.",
    invalid: "Esse email não parece certo.",
    tooMany: "Foram muitas tentativas. Espere alguns minutos.",
    failed: "Não deu certo. Tente de novo daqui a pouco.",
    checkFailed: "Não consegui saber se você é uma pessoa. Tente mais uma vez.",
    checkExpired: "A verificação de que você é uma pessoa expirou. Tente mais uma vez.",
    checkBlocked:
      "A verificação de que você é uma pessoa não carregou. Se você usa um bloqueador de conteúdo, pause ele nesta página e tente de novo.",
  },
};

export const pillClassName =
  "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background outline-none transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] aria-disabled:pointer-events-none aria-disabled:opacity-60 motion-reduce:active:scale-100";

/** What each answer from /api/subscribe other than a 200 means. */
const PROBLEMS: Record<number, Problem> = {
  400: "invalid",
  403: "checkFailed",
  410: "checkExpired",
  429: "tooMany",
};

/**
 * Asks for an email address, checks that a person typed it, and sends it the
 * link that confirms it.
 */
export function SubscribeForm({
  lang,
  isPage = false,
  className = "",
}: {
  lang: Language;
  /** The form is what the page is about, so its title is the page's. */
  isPage?: boolean;
  className?: string;
}) {
  const copy = COPY[lang];
  const id = useId();
  const checkRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<
    "idle" | "checking" | "challenge" | "sending" | "sent"
  >("idle");
  const [problem, setProblem] = useState<Problem | null>(null);
  const isBusy = status !== "idle";

  async function subscribe(email: string, fax: FormDataEntryValue | null) {
    if (!SITE_KEY || !checkRef.current) {
      console.error("NEXT_PUBLIC_TURNSTILE_SITE_KEY wasn't set when the site was built.");
      return "failed";
    }

    try {
      const check = await checkPerson(checkRef.current, {
        siteKey: SITE_KEY,
        action: SUBSCRIBE_CHECK,
        language: LANGUAGES[lang].htmlLang,
        onChallenge: () => setStatus("challenge"),
      });

      setStatus("sending");
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang, fax, check }),
      });
      return response.ok ? null : (PROBLEMS[response.status] ?? "failed");
    } catch (error) {
      if (!(error instanceof CheckError)) return "failed";
      return ({ failed: "checkFailed", expired: "checkExpired", blocked: "checkBlocked" } as const)[
        error.reason
      ];
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const form = event.currentTarget;
    const input = form.elements.namedItem("email") as HTMLInputElement;
    const email = input.value.trim();

    if (!isEmailAddress(email)) {
      setProblem("invalid");
      input.focus();
      return;
    }

    setProblem(null);
    setStatus("checking");

    const found = await subscribe(email, new FormData(form).get("fax"));
    setProblem(found);
    setStatus(found ? "idle" : "sent");
  }

  const Title = isPage ? "h1" : "h2";

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`${isPage ? "" : "border-t border-border pt-8"} ${className}`}
    >
      <Title
        id={`${id}-title`}
        className={
          isPage
            ? "title-depth text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
            : "text-lg font-semibold tracking-tight"
        }
      >
        <span>{copy.title}</span>
      </Title>
      <p className={`text-pretty text-muted ${isPage ? "mt-4 text-lg" : "mt-1"}`}>
        {copy.description}
      </p>

      {status !== "sent" && (
        <form noValidate onSubmit={handleSubmit} className={`flex max-w-md gap-2 ${isPage ? "mt-8" : "mt-5"}`}>
          <input
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            maxLength={MAX_EMAIL_LENGTH}
            readOnly={isBusy}
            // Ready by the time they're done typing, and nobody else pays for it
            onFocus={() => SITE_KEY && loadTurnstile().catch(() => {})}
            aria-label={copy.label}
            aria-invalid={problem === "invalid"}
            aria-describedby={problem ? `${id}-error` : undefined}
            placeholder={copy.placeholder}
            className="h-11 min-w-0 flex-1 rounded-full border border-border bg-background px-4 text-base outline-none transition-colors placeholder:text-muted placeholder:opacity-60 focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
          />
          {/* Nobody sees this one. Whatever fills it in isn't a person. */}
          <input
            name="fax"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only"
          />
          <button type="submit" aria-disabled={isBusy} className={pillClassName}>
            {status === "sending"
              ? copy.sending
              : status === "idle"
                ? copy.action
                : copy.checking}
          </button>
        </form>
      )}

      {/* Always on the page, so screen readers hear it change */}
      <p role="status" className="text-pretty">
        {status === "challenge" && (
          <span className="mt-4 block text-sm text-muted">{copy.challenge}</span>
        )}
        {status === "sent" && (
          <span className="mt-5 block animate-fade-in font-medium">{copy.sent}</span>
        )}
      </p>
      {/* Turnstile draws its checkbox in here, right after the button in tab order */}
      {status !== "sent" && (
        <div ref={checkRef} className={`max-w-md ${status === "challenge" ? "mt-3" : ""}`} />
      )}
      {problem && (
        <p id={`${id}-error`} role="alert" className="mt-3 text-pretty text-sm text-muted">
          {copy[problem]}
        </p>
      )}
    </section>
  );
}
