import { customAlphabet } from "nanoid";

// Unambiguous alphabet (no 0/O/I/l) since these end up in URLs people read aloud/type.
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export const generateSlug = customAlphabet(alphabet, 12);
export const generateFilename = customAlphabet(alphabet, 16);

/* ------------------------------------------------------------------ */
/* Links people choose themselves                                      */
/* ------------------------------------------------------------------ */

export const SLUG_MIN = 3;
export const SLUG_MAX = 60;

/**
 * Whatever somebody typed → the link it becomes.
 *
 * Forgiving on purpose: "Little something for Nikita!" and "nikita's surprise"
 * are both fine to type, and come out as `little-something-for-nikita` and
 * `nikitas-surprise`. Accents are folded (é → e), apostrophes vanish rather than
 * becoming a gap, & reads as "and", and everything else that isn't a letter or a
 * digit becomes a single hyphen. Always lower case, so a link read aloud can't be
 * mistyped by its capitals.
 */
export function normalizeSlug(raw: string): string {
  return raw
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
}

/** Null when the normalized slug is usable; otherwise what to tell the person. */
export function slugProblem(slug: string): string | null {
  if (slug.length < SLUG_MIN) return `Make it at least ${SLUG_MIN} letters or numbers long.`;
  return null;
}
