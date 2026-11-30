import { z } from "zod";
import { OBJECT_IDS } from "./library";
import { COLOUR_IDS, LIMITS, RIBBON_COLOUR_IDS, RIBBON_STYLE_IDS, WRAP_IDS } from "./theme";

/**
 * The Little Things Bouquet — content.
 *
 * Each thing in the bouquet is stored as what it is (a library id, so only real
 * objects can be saved), how it looks, where it sits, and what it says.
 * Positions are percentages of the bouquet canvas, so the same arrangement holds
 * at every screen size. Nothing about the opening — which notes have been read,
 * whether the paper is open — is stored; that is the recipient's moment.
 *
 * Every field is optional; an empty bouquet still renders a tasteful one.
 */

export const elementSchema = z.object({
  /** Stable across edits and reorders. */
  id: z.string().min(1).max(40),
  type: z.enum(OBJECT_IDS),
  /** "" = the object's default colour. Unsupported colours fall back too. */
  colour: z.union([z.enum(COLOUR_IDS), z.literal("")]).default(""),
  note: z.string().max(LIMITS.note).default(""),
  /** Only the initials tag uses this. */
  initials: z.string().max(LIMITS.initials).default(""),
  /** Centre of the object, as % of the canvas width / height. */
  x: z.number().min(0).max(100).default(50),
  y: z.number().min(0).max(100).default(40),
  rotation: z.number().min(-35).max(35).default(0),
  scale: z.number().min(0.6).max(1.5).default(1),
  /** 1 = behind, 2 = middle, 3 = in front. */
  layer: z.number().int().min(1).max(3).default(2),
});

export type BouquetElement = z.infer<typeof elementSchema>;

export const littleThingsBouquetContentSchema = z.object({
  wrappingStyle: z.enum(WRAP_IDS).default("vintage-cream"),
  ribbonStyle: z.enum(RIBBON_STYLE_IDS).default("satin"),
  ribbonColour: z.enum(RIBBON_COLOUR_IDS).default("burgundy"),
  recipientName: z.string().max(LIMITS.recipientName).default(""),
  tagText: z.string().max(LIMITS.tagText).default(""),
  elements: z.array(elementSchema).max(LIMITS.elements).default([]),
  finalMessage: z.string().max(LIMITS.finalMessage).default(""),
});

export type LittleThingsBouquetContent = z.infer<typeof littleThingsBouquetContentSchema>;

export const emptyLittleThingsBouquetContent: LittleThingsBouquetContent = littleThingsBouquetContentSchema.parse({});
