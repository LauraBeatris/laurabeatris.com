"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { pillClassName, SubscribeForm } from "@/components/subscribe-form";
import { isLanguage, LANGUAGES, type Language } from "@/lib/languages";

const COPY: Record<
  Language,
  Record<"title" | "ask" | "action" | "confirming" | "done" | "doneNote" | "blog" | "expired" | "failed", string>
> = {
  en: {
    title: "One last click",
    ask: "Confirm and I'll email you when I publish a new post.",
    action: "Confirm subscription",
    confirming: "Confirming…",
    done: "You're in",
    doneNote: "The next post will be in your inbox the day it comes out, or the day after.",
    blog: "Back to the blog",
    expired: "That link is too old or incomplete. Ask for a new one below.",
    failed: "That didn't go through. Try again in a bit.",
  },
  "pt-br": {
    title: "Só mais um clique",
    ask: "Confirme e eu te escrevo quando publicar um post novo.",
    action: "Confirmar inscrição",
    confirming: "Confirmando…",
    done: "Inscrição confirmada",
    doneNote: "O próximo post chega no seu email no dia em que sair, ou no dia seguinte.",
    blog: "Voltar para o blog",
    expired: "Esse link é antigo ou está incompleto. Peça um novo aqui embaixo.",
    failed: "Não deu certo. Tente de novo daqui a pouco.",
  },
};

function listenToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** Reads `#<lang>.<token>`, which only the browser can see. */
function useLink() {
  const hash = useSyncExternalStore(
    listenToHash,
    () => window.location.hash.slice(1),
    () => null,
  );
  if (hash === null) return null;

  const dot = hash.indexOf(".");
  const lang = hash.slice(0, dot);
  return dot > 0 && isLanguage(lang)
    ? { lang, token: hash.slice(dot + 1) }
    : { lang: "en" as const, token: "" };
}

export function ConfirmSubscription() {
  const link = useLink();
  const [status, setStatus] = useState<
    "idle" | "confirming" | "done" | "expired" | "failed"
  >("idle");

  // Until the browser has read the address there's nothing true to show
  if (!link) return null;

  const { lang, token } = link;
  const copy = COPY[lang];

  // Someone who came without a link, which is a fine way to subscribe too
  if (!token || status === "expired") {
    return (
      <div lang={LANGUAGES[lang].htmlLang}>
        {status === "expired" && (
          <p role="alert" className="mb-8 text-pretty text-lg">
            {copy.expired}
          </p>
        )}
        <h1 className="sr-only">Blog</h1>
        <SubscribeForm lang={lang} />
      </div>
    );
  }

  async function confirm() {
    if (status === "confirming") return;
    setStatus("confirming");

    try {
      const response = await fetch("/api/subscribe/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setStatus(response.ok ? "done" : response.status === 400 ? "expired" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  const isDone = status === "done";

  return (
    <div lang={LANGUAGES[lang].htmlLang}>
      <div role="status">
        <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
          <span>{isDone ? copy.done : copy.title}</span>
        </h1>
        <p className="mt-4 text-pretty text-xl leading-relaxed text-muted">
          {isDone ? copy.doneNote : copy.ask}
        </p>
      </div>

      {isDone ? (
        <Link href="/blog" className={`mt-8 ${pillClassName}`}>
          {copy.blog}
        </Link>
      ) : (
        <button
          type="button"
          onClick={confirm}
          aria-disabled={status === "confirming"}
          className={`mt-8 ${pillClassName}`}
        >
          {status === "confirming" ? copy.confirming : copy.action}
        </button>
      )}

      {status === "failed" && (
        <p role="alert" className="mt-3 text-pretty text-sm text-muted">
          {copy.failed}
        </p>
      )}
    </div>
  );
}
