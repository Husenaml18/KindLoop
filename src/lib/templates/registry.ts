/**
 * Every template Kindloop can make a gift from.
 *
 * The eleven standalone experiences live in `sections.ts`; the two *containers* —
 * Personalized Website and Mini World — are added here, on top of them. The split
 * is not organisational tidiness: it is what stops a container from containing
 * itself. `sections.ts` cannot see this file, so the set both of them compose
 * from provably excludes both of them, and the infinite regress is impossible
 * rather than merely guarded against.
 *
 * The public API is unchanged: `getTemplate`, `isTemplateId`, `TemplateId` and
 * `TEMPLATE_REGISTRY` mean what they always did.
 */

import { SECTION_REGISTRY, type TemplateDefinition } from "./sections";

/* Personalized Website and Mini World are held back for launch. Their code is
   still in ./personalized-website and ./mini-world; to bring them back, restore
   their registry entries here (see git history), plus demos.ts and the catalog. */

export type { TemplateDefinition };
export { SECTION_REGISTRY, getSectionTemplate } from "./sections";

export const TEMPLATE_REGISTRY = {
  ...SECTION_REGISTRY,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- registry mixes templates with different content types
} satisfies Record<string, TemplateDefinition<any>>;

export type TemplateId = keyof typeof TEMPLATE_REGISTRY;

/**
 * Whether anything costs money at all. While every template is free there is
 * nothing to lock, so anything about locking (the profile's "Locked" tab) stays
 * out of sight — and comes back on its own the moment a template has a price.
 */
export const HAS_PAID_TEMPLATES = Object.values(TEMPLATE_REGISTRY).some((t) => t.isPaid);

export function getTemplate(
  id: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
): TemplateDefinition<any> | undefined {
  return TEMPLATE_REGISTRY[id as TemplateId];
}

export function isTemplateId(id: string): id is TemplateId {
  return id in TEMPLATE_REGISTRY;
}
