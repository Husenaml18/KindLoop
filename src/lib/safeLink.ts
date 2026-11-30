/**
 * Turning whatever a sender typed into a "link" field into something safe to put
 * in an `href` — or nothing at all.
 *
 * Every link a gift renders comes from free text, and two things go wrong with
 * free text in an href:
 *
 *   - a bare word ("bye", "my playlist") is a *relative* URL, so the browser
 *     resolves it against the gift's own address and the recipient lands on
 *     /g/bye — a page that does not exist;
 *   - `javascript:` and `data:` would run in the recipient's browser.
 *
 * So only absolute http(s), mailto and tel links get through. A bare domain
 * ("open.spotify.com/…", "example.com") is helped along with https://, since
 * that is plainly what was meant. Anything else returns null and the caller
 * renders no link, rather than one that goes nowhere.
 */

const BARE_DOMAIN = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i;

export function safeHref(raw: string | null | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!value) return null;

  if (/^(mailto|tel):/i.test(value)) return value.length > 7 ? value : null;

  const candidate = /^https?:\/\//i.test(value)
    ? value
    : BARE_DOMAIN.test(value)
      ? `https://${value}`
      : null;
  if (!candidate) return null;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") return null;
    return url.href;
  } catch {
    return null;
  }
}

/** For editors: true when something was typed but it won't become a link. */
export function isUnusableLink(raw: string | null | undefined): boolean {
  return Boolean((raw ?? "").trim()) && safeHref(raw) === null;
}
