"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

export type CookieConsentChoice = "accepted" | "essential";

const COOKIE_CONSENT_KEY = "antorcha-cookie-consent";
const COOKIE_CONSENT_EVENT = "antorcha:cookie-consent-changed";

function readStoredConsent(): CookieConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (raw === "accepted" || raw === "essential") return raw;
  } catch {
    // Ignore storage read failures in restricted browsing modes.
  }
  return null;
}

function persistConsent(choice: CookieConsentChoice) {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
  } catch {
    // Ignore storage write failures.
  }
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: choice }));
}

function useCookieConsentState() {
  const [hydrated, setHydrated] = useState(false);
  const [choice, setChoice] = useState<CookieConsentChoice | null>(null);

  useEffect(() => {
    setChoice(readStoredConsent());
    setHydrated(true);

    const handleChange = (event: Event) => {
      const custom = event as CustomEvent<CookieConsentChoice>;
      if (custom.detail === "accepted" || custom.detail === "essential") {
        setChoice(custom.detail);
      } else {
        setChoice(readStoredConsent());
      }
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, handleChange);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, handleChange);
  }, []);

  const choose = (nextChoice: CookieConsentChoice) => {
    setChoice(nextChoice);
    persistConsent(nextChoice);
  };

  return { hydrated, choice, choose };
}

/**
 * Renders the discreet bottom cookie consent banner and gates optional analytics
 * behind explicit user acceptance.
 */
export function CookieConsentManager() {
  const { hydrated, choice, choose } = useCookieConsentState();

  return (
    <>
      {choice === "accepted" && <Analytics />}

      {hydrated && choice === null && (
        <aside
          aria-label="Aviso de cookies y almacenamiento local"
          className="fixed bottom-24 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md z-30 rounded-xl border border-border/80 bg-card/95 backdrop-blur-md p-4 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Cookie className="h-4 w-4" aria-hidden="true" />
            </div>

            <div className="space-y-3 min-w-0">
              <p className="text-xs text-neutral-300 leading-relaxed">
                Usamos almacenamiento esencial para tu carrito y sesión segura, y
                analítica opcional solo si la autorizas. Consulta nuestra{" "}
                <Link
                  href="/cookies"
                  className="text-primary underline underline-offset-2 hover:text-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-xs"
                >
                  Política de Cookies
                </Link>
                .
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => choose("accepted")}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-8 px-3.5 cursor-pointer"
                >
                  Aceptar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => choose("essential")}
                  className="border-border bg-background/70 text-foreground hover:bg-secondary text-xs h-8 px-3.5 cursor-pointer"
                >
                  Solo esenciales
                </Button>
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}

/**
 * Interactive preference card embedded in `/cookies` so visitors can review or update their choice.
 */
export function CookiePreferenceControl() {
  const { hydrated, choice, choose } = useCookieConsentState();

  if (!hydrated) return null;

  return (
    <section
      aria-label="Gestionar preferencia de cookies"
      className="rounded-xl border border-primary/40 bg-card p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
            Tu preferencia actual de cookies
          </h2>
          <p className="text-sm text-neutral-300 mt-0.5">
            Estado:{" "}
            <strong className="text-foreground">
              {choice === "accepted"
                ? "Aceptadas (esenciales + analítica)"
                : choice === "essential"
                  ? "Solo esenciales"
                  : "Pendiente de selección"}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={choice === "accepted" ? "default" : "outline"}
            onClick={() => choose("accepted")}
            className="cursor-pointer"
          >
            Aceptar
          </Button>
          <Button
            type="button"
            size="sm"
            variant={choice === "essential" ? "default" : "outline"}
            onClick={() => choose("essential")}
            className="cursor-pointer"
          >
            Solo esenciales
          </Button>
        </div>
      </div>
    </section>
  );
}
