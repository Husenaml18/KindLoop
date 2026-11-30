import { z } from "zod";
import { FINISH_IDS, LIMITS, ORIENTATION_IDS, STRIP_IDS } from "./theme";

/**
 * The Little Photobooth — content.
 *
 * Only what the sender chose is stored: the photographs (as uploaded URLs, never
 * image data), their order, the look, and the words. Everything about the booth
 * itself — which photo is developing, whether the curtain is open — is the
 * recipient's moment and lives in their browser, not here.
 *
 * Every field is optional. A booth with three photographs and no words still
 * works; the view leaves out what isn't there instead of leaving gaps.
 */

export const MIN_PHOTOS = 4;
export const MAX_PHOTOS = 5;

export const photoSchema = z.object({
  /** Stable across reorders, so React keys and captions follow the photo. */
  id: z.string().min(1).max(40),
  url: z.string().max(LIMITS.url).default(""),
  caption: z.string().max(LIMITS.caption).default(""),
  /** Focal point, 0–100 — where `object-position` centres the crop. */
  focusX: z.number().min(0).max(100).default(50),
  focusY: z.number().min(0).max(100).default(50),
});

export type BoothPhoto = z.infer<typeof photoSchema>;

export const littlePhotoboothContentSchema = z.object({
  /** In strip order. Can hold one more than `photoCount` — a photo set aside when
      switching from 5 to 4 is kept, not thrown away. */
  photos: z.array(photoSchema).max(MAX_PHOTOS).default([]),
  photoCount: z.union([z.literal(4), z.literal(5)]).default(4),
  finish: z.enum(FINISH_IDS).default("warm-vintage"),
  stripStyle: z.enum(STRIP_IDS).default("warm-cream"),
  orientation: z.enum(ORIENTATION_IDS).default("vertical"),

  footerTitle: z.string().max(LIMITS.footerTitle).default(""),
  names: z.string().max(LIMITS.names).default(""),
  date: z.string().max(LIMITS.date).default(""),
  message: z.string().max(LIMITS.message).default(""),

  /** Whether the booth's sounds start on. The recipient can still switch them. */
  soundEnabled: z.boolean().default(true),
});

export type LittlePhotoboothContent = z.infer<typeof littlePhotoboothContentSchema>;

export const emptyLittlePhotoboothContent: LittlePhotoboothContent = littlePhotoboothContentSchema.parse({});

/** The photographs that actually go on the strip, in order. */
export function stripPhotos(content: LittlePhotoboothContent): BoothPhoto[] {
  return content.photos.filter((p) => p.url.trim()).slice(0, content.photoCount);
}
