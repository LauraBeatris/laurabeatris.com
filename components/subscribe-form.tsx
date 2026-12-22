"use client";

import { useId, useState, type FormEvent } from "react";
import { isEmailAddress, MAX_EMAIL_LENGTH } from "@/lib/contact";
import type { Language } from "@/lib/languages";

const COPY: Record<
  Language,
  {
    title: string;
    description: string;
    label: string;
    placeholder: string;
    action: string;
    sending: string;
    sent: string;
    invalid: string;
    tooMany: string;
    failed: string;
  }
> = {
  en: {
    title: "Get the next post by email",
    description: "I'll write to you when a new one is out, and only then.",
    label: "Your email",
    placeholder: "you@example.com",
    action: "Subscribe",
    sending: "Sending…",
    sent: "Almost there. Open the email I just sent you and confirm.",
    invalid: "That email address doesn't look right.",
    tooMany: "That's a lot of tries. Give it a few minutes.",
    failed: "That didn't go through. Try again in a bit.",
  },
  "pt-br": {
    title: "Receba o próximo post por email",
    description: "Eu te escrevo quando sair um novo, e só nessa hora.",
    label: "Seu email",
    placeholder: "voce@exemplo.com",
    action: "Inscrever",
    sending: "Enviando…",
    sent: "Quase lá. Abra o email que acabei de te mandar e confirme.",
    invalid: "Esse email não parece certo.",
    tooMany: "Foram muitas tentativas. Espere alguns minutos.",
    failed: "Não deu certo. Tente de novo daqui a pouco.",
  },
};

export const pillClassName =
  "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background outline-none transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] aria-disabled:pointer-events-none aria-disabled:opacity-60 motion-reduce:active:scale-100";

/** Asks for an email address, and sends it the link that confirms it. */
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
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;

    const form = event.currentTarget;
    const input = form.elements.namedItem("email") as HTMLInputElement;
    const email = input.value.trim();

    if (!isEmailAddress(email)) {
      setError(copy.invalid);
      input.focus();
      return;
    }

    setError(null);
    setStatus("sending");

    let answer = 0;
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang, fax: new FormData(form).get("fax") }),
      });
      answer = response.status;
    } catch {}

    if (answer === 200) {
      setStatus("sent");
      return;
    }

    setStatus("idle");
    setError(
      answer === 400 ? copy.invalid : answer === 429 ? copy.tooMany : copy.failed,
    );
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
            readOnly={status === "sending"}
            aria-label={copy.label}
            aria-invalid={error !== null}
            aria-describedby={error ? `${id}-error` : undefined}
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
          <button type="submit" aria-disabled={status === "sending"} className={pillClassName}>
            {status === "sending" ? copy.sending : copy.action}
          </button>
        </form>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-3 text-pretty text-sm text-muted">
          {error}
        </p>
      )}
      {/* Always on the page, so screen readers hear it change */}
      <p role="status" className="text-pretty font-medium">
        {status === "sent" && <span className="mt-5 block animate-fade-in">{copy.sent}</span>}
      </p>
    </section>
  );
}
