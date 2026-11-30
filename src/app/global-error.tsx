"use client";

/**
 * The last line of defence: an error in the root layout itself. It replaces the
 * whole document, so it carries its own <html>, <body> and styles — global CSS
 * and fonts are not loaded here.
 */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "96px 24px",
          textAlign: "center",
          background: "#efe6d2",
          color: "#4a3a28",
          fontFamily: "Georgia, serif",
        }}
      >
        <title>Something came unstuck — Kindloop</title>
        <h1 style={{ margin: 0, fontWeight: 500, fontSize: 34, color: "#2b2013" }}>Something came unstuck</h1>
        <p style={{ margin: "12px 0 0", maxWidth: 420, fontSize: 15, lineHeight: 1.6, fontFamily: "system-ui, sans-serif" }}>
          Kindloop hit a snag loading this page. Nothing you made has been lost.
        </p>
        <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => retry()}
            style={{ padding: "10px 24px", borderRadius: 999, border: "none", background: "#b07a2e", color: "#fdf6e8", fontSize: 14 }}
          >
            Try again
          </button>
          {/* A plain anchor on purpose: a full reload is the point here. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ padding: "10px 24px", borderRadius: 999, border: "1px solid rgba(43,32,19,.25)", color: "#2b2013", fontSize: 14, textDecoration: "none" }}>
            Back to Kindloop
          </a>
        </div>
      </body>
    </html>
  );
}
