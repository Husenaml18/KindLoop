import type { z } from "zod";

/**
 * Make a draft fit its template's schema instead of refusing it.
 *
 * Most editor fields don't carry a `maxLength`, so somebody can type past a
 * schema's limit. Refusing the save at that point loses an evening's writing over
 * a character count. So the only failures that can be repaired are repaired: a
 * string over its `max` is shortened to it, and a list over its `max` keeps its
 * first entries. Anything else is a real problem and still fails.
 *
 * Returns the parsed content plus the paths that were shortened, so the editor
 * can say what changed rather than doing it silently.
 */
export function fitToSchema<T>(
  schema: z.ZodType<T>,
  input: unknown
): { success: true; data: T; trimmed: string[] } | { success: false; error: z.ZodError } {
  const draft: unknown = structuredClone(input);
  const trimmed = new Set<string>();

  for (let pass = 0; pass < 6; pass++) {
    const result = schema.safeParse(draft);
    if (result.success) return { success: true, data: result.data, trimmed: [...trimmed] };

    let repaired = false;
    for (const issue of result.error.issues) {
      if (issue.code !== "too_big" || typeof issue.maximum !== "number") continue;
      const path = issue.path;
      if (path.length === 0) continue;

      const parent = path.slice(0, -1).reduce<unknown>(
        (node, key) => (node && typeof node === "object" ? (node as Record<PropertyKey, unknown>)[key as PropertyKey] : undefined),
        draft
      );
      if (!parent || typeof parent !== "object") continue;
      const key = path[path.length - 1] as PropertyKey;
      const current = (parent as Record<PropertyKey, unknown>)[key];
      const max = Number(issue.maximum);

      if (typeof current === "string") {
        let cut = current.slice(0, max);
        /* Never leave half an emoji behind. */
        if (/[\uD800-\uDBFF]$/.test(cut)) cut = cut.slice(0, -1);
        (parent as Record<PropertyKey, unknown>)[key] = cut;
      } else if (Array.isArray(current)) {
        (parent as Record<PropertyKey, unknown>)[key] = current.slice(0, max);
      } else {
        continue;
      }
      trimmed.add(path.join("."));
      repaired = true;
    }

    if (!repaired) return { success: false, error: result.error };
  }

  const last = schema.safeParse(draft);
  return last.success
    ? { success: true, data: last.data, trimmed: [...trimmed] }
    : { success: false, error: last.error };
}

/** "letters.0.title" → "title", for a message a person reads. */
export function fieldLabel(path: string): string {
  const parts = path.split(".").filter((p) => !/^\d+$/.test(p));
  const last = parts[parts.length - 1] ?? path;
  return last.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
}
