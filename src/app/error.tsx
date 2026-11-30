"use client";

import Link from "next/link";
import { useEffect } from "react";
import { fraunces, spaceGrotesk } from "./fonts";
import theme from "./theme.module.css";

/**
 * When something on a page throws.
 *
 * The rule for every screen is that it never dead-ends: there is always a way to
 * try again and a way out. Said plainly, in the product's own voice, rather than
 * the framework's grey "Application error".
 */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      className={`${theme.themeRoot} ${fraunces.variable} ${spaceGrotesk.variable} flex flex-1 flex-col items-center justify-center px-6 py-24 text-center`}
      style={{
        minHeight: "100dvh",
        background: "linear-gradient(180deg, var(--bg2) 0%, var(--bg0) 40%, var(--bg1) 100%)",
        color: "var(--ink-muted)",
        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
      }}
    >
      <p className="m-0" style={{ fontSize: 40 }} aria-hidden>✉️</p>
      <h1
        className="m-0 mt-4"
        style={{ fontFamily: "var(--font-fraunces), serif", fontWeight: 500, fontSize: "clamp(28px,4vw,40px)", color: "var(--ink)" }}
      >
        Something came unstuck
      </h1>
      <p className="m-0 mt-3 max-w-md" style={{ fontSize: 15, lineHeight: 1.6 }}>
        This page hit a snag on our side. Nothing you made has been lost — try again,
        or head back and pick up where you left off.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full px-6 py-2.5 text-sm font-medium"
          style={{ background: "var(--brass)", color: "var(--on-dark)", border: "none" }}
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full px-6 py-2.5 text-sm font-medium no-underline"
          style={{ border: "1px solid rgba(43,32,19,.25)", color: "var(--ink)" }}
        >
          Back to Kindloop
        </Link>
        <Link
          href="/templates"
          className="rounded-full px-6 py-2.5 text-sm font-medium no-underline"
          style={{ border: "1px solid rgba(43,32,19,.25)", color: "var(--ink)" }}
        >
          Browse experiences
        </Link>
      </div>
    </div>
  );
}
