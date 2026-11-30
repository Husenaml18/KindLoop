"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { normalizeSlug, slugProblem, SLUG_MAX } from "@/lib/slug";
import { renameGiftLink } from "./actions";

const label: React.CSSProperties = {
  fontFamily: "var(--font-ibm-plex-mono), monospace",
  fontSize: 9.5,
  letterSpacing: ".16em",
  textTransform: "uppercase",
  color: "var(--label-on-paper)",
};

const pill =
  "cursor-pointer rounded-full px-4 py-2 text-xs font-medium disabled:cursor-default disabled:opacity-50";

/**
 * The share link, and the place to make it personal.
 *
 * People type what they mean — "Little something for Nikita" — and see the link
 * it becomes as they type. Whether it is free is only known once the server has
 * checked, and when it isn't, the answer comes with free alternatives one tap
 * away rather than a dead end.
 */
export function ShareLinkEditor({ giftId, slug: initialSlug }: { giftId: string; slug: string }) {
  const [slug, setSlug] = useState(initialSlug);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  /* The host only exists in the browser; the server renders the bare path. */
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.host,
    () => ""
  );

  const path = `/g/${slug}`;
  const preview = normalizeSlug(draft);
  const localProblem = draft.trim() ? slugProblem(preview) : null;

  function startEditing() {
    setDraft(slug);
    setMessage(null);
    setSuggestions([]);
    setJustSaved(false);
    setEditing(true);
  }

  function save(value: string) {
    const next = normalizeSlug(value);
    if (slugProblem(next)) return;
    if (next === slug) {
      setEditing(false);
      return;
    }
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await renameGiftLink(giftId, next);
        if (result.ok) {
          setSlug(result.slug);
          setEditing(false);
          setSuggestions([]);
          setJustSaved(true);
        } else {
          setDraft(next);
          setMessage(result.message);
          setSuggestions(result.suggestions);
        }
      } catch {
        setMessage("That didn't save — check your connection and try again.");
      }
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard can be blocked; the link is on screen to copy by hand. */
    }
  }

  return (
    <div
      className="flex flex-col gap-2 rounded-xl p-4 text-sm"
      style={{ background: "var(--paper)", border: "1px solid rgba(43,32,19,.12)" }}
    >
      <p className="m-0" style={label}>
        Share link
      </p>

      {!editing ? (
        <>
          <a
            href={path}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-medium underline"
            style={{ color: "var(--ink)", overflowWrap: "anywhere" }}
          >
            {origin ? `${origin}${path}` : path}
          </a>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startEditing}
              className={pill}
              style={{ background: "var(--brass)", color: "var(--on-dark)", border: "none" }}
            >
              ✎ Make it personal
            </button>
            <button
              type="button"
              onClick={copy}
              className={pill}
              style={{ background: "transparent", color: "var(--ink)", border: "1px solid rgba(43,32,19,.25)" }}
            >
              {copied ? "Copied ✓" : "Copy link"}
            </button>
            {justSaved && (
              <span role="status" className="text-xs" style={{ color: "#4a6b3a" }}>
                Saved — this is the link now.
              </span>
            )}
          </div>
        </>
      ) : (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save(draft);
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Call it anything — like “gift for Nikita” or “nikitas-surprise”.
            </span>
            <span
              className="flex items-center overflow-hidden rounded-lg"
              style={{ background: "#fffdf7", border: "1px solid rgba(43,32,19,.22)" }}
            >
              <span className="shrink-0 py-2 pl-3 text-sm" style={{ color: "var(--ink-faint)" }}>
                /g/
              </span>
              <input
                autoFocus
                value={draft}
                maxLength={SLUG_MAX + 20}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setMessage(null);
                  setSuggestions([]);
                }}
                placeholder="little-something-for-nikita"
                aria-invalid={Boolean(message || localProblem)}
                className="min-w-0 flex-1 bg-transparent py-2 pr-3 text-sm outline-none"
                style={{ color: "var(--ink)", border: "none" }}
              />
            </span>
          </label>

          {draft.trim() && preview !== draft && !localProblem && (
            <span className="text-xs" style={{ color: "var(--ink-muted)", overflowWrap: "anywhere" }}>
              Your link will be <strong style={{ color: "var(--ink)" }}>/g/{preview}</strong>
            </span>
          )}

          {(message || localProblem) && (
            <span role="alert" className="text-xs" style={{ color: "#a3402a", lineHeight: 1.5 }}>
              {message ?? localProblem}
            </span>
          )}

          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                These are free:
              </span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => save(s)}
                  disabled={isPending}
                  className="cursor-pointer rounded-full px-3 py-1 text-xs"
                  style={{ background: "var(--khaki-pale)", color: "var(--ink)", border: "1px solid rgba(43,32,19,.18)" }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <p className="m-0 text-xs" style={{ color: "var(--ink-faint)", lineHeight: 1.5 }}>
            Already sent the old link? It keeps working — it&apos;ll bring them straight here.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isPending || !draft.trim() || Boolean(localProblem)}
              className={pill}
              style={{ background: "var(--brass)", color: "var(--on-dark)", border: "none" }}
            >
              {isPending ? "Checking…" : "Save link"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={isPending}
              className={pill}
              style={{ background: "transparent", color: "var(--ink)", border: "1px solid rgba(43,32,19,.25)" }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
