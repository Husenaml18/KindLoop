/**
 * The ten experiences.
 *
 * Everything a gift can be on its own, and everything a Personalized Website can be
 * assembled from. `registry.ts` composes this with Personalized Website itself to make
 * the full set the rest of the app sees; nothing else should import this file.
 */

import type { ComponentType } from "react";
import type { z } from "zod";

import {
  memoryverseContentSchema,
  emptyMemoryverseContent,
} from "./memoryverse/schema";
import { MemoryverseEditor } from "./memoryverse/Editor";
import { MemoryverseView } from "./memoryverse/View";

import {
  digitalScrapbookContentSchema,
  emptyDigitalScrapbookContent,
} from "./digital-scrapbook/schema";
import { DigitalScrapbookEditor } from "./digital-scrapbook/Editor";
import { DigitalScrapbookView } from "./digital-scrapbook/View";

import {
  loveLetterContentSchema,
  emptyLoveLetterContent,
} from "./love-letter/schema";
import { LoveLetterEditor } from "./love-letter/Editor";
import { LoveLetterView } from "./love-letter/View";

import { openWhenContentSchema, emptyOpenWhenContent } from "./open-when/schema";
import { OpenWhenEditor } from "./open-when/Editor";
import { OpenWhenView } from "./open-when/View";

import { countdownContentSchema, emptyCountdownContent } from "./countdown-gift/schema";
import { CountdownGiftEditor } from "./countdown-gift/Editor";
import { CountdownGiftView } from "./countdown-gift/View";

import { memoryPuzzleContentSchema, emptyMemoryPuzzleContent } from "./memory-puzzle/schema";
import { MemoryPuzzleEditor } from "./memory-puzzle/Editor";
import { MemoryPuzzleView } from "./memory-puzzle/View";

import { surpriseBoxContentSchema, emptySurpriseBoxContent } from "./surprise-reveal-box/schema";
import { SurpriseBoxEditor } from "./surprise-reveal-box/Editor";
import { SurpriseBoxView } from "./surprise-reveal-box/View";

import { treasureHuntContentSchema, emptyTreasureHuntContent } from "./treasure-hunt/schema";
import { TreasureHuntEditor } from "./treasure-hunt/Editor";
import { TreasureHuntView } from "./treasure-hunt/View";

import { mothersDayContentSchema, emptyMothersDayContent } from "./mothers-day-letter/schema";
import { MothersDayLetterEditor } from "./mothers-day-letter/Editor";
import { MothersDayLetterView } from "./mothers-day-letter/View";

import { winYouBackContentSchema, emptyWinYouBackContent } from "./win-you-back/schema";
import { WinYouBackEditor } from "./win-you-back/Editor";
import { WinYouBackView } from "./win-you-back/View";

import { redFlagsContentSchema, emptyRedFlagsContent } from "./red-flags/schema";
import { RedFlagsEditor } from "./red-flags/Editor";
import { RedFlagsView } from "./red-flags/View";

import {
  littlePhotoboothContentSchema,
  emptyLittlePhotoboothContent,
} from "./little-photobooth/schema";
import { LittlePhotoboothEditor } from "./little-photobooth/Editor";
import { LittlePhotoboothView } from "./little-photobooth/View";

import {
  littleThingsBouquetContentSchema,
  emptyLittleThingsBouquetContent,
} from "./little-things-bouquet/schema";
import { LittleThingsBouquetEditor } from "./little-things-bouquet/Editor";
import { LittleThingsBouquetView } from "./little-things-bouquet/View";

import { birthdayCardContentSchema, emptyBirthdayCardContent } from "./birthday-card/schema";
import { BirthdayCardEditor } from "./birthday-card/Editor";
import { BirthdayCardView } from "./birthday-card/View";

export interface TemplateDefinition<TContent = unknown> {
  id: string;
  displayName: string;
  description: string;
  isPaid: boolean;
  priceCents?: number;
  contentSchema: z.ZodType<TContent>;
  emptyContent: TContent;
  Editor: ComponentType<{
    value: TContent;
    onChange: (value: TContent) => void;
    uploadPhoto: (file: File) => Promise<string>;
  }>;
  /**
   * `embedded` asks the view to fill its container instead of the viewport —
   * used by editor previews and demo frames.
   */
  View: ComponentType<{ content: TContent; embedded?: boolean }>;
  /**
   * Templates whose editor owns its own preview pane (and therefore needs the
   * whole width) opt in here; the create screen then skips its generic split.
   */
  fullWidthEditor?: boolean;
  /** A public, no-signup walkthrough at /demo/<id>. */
  hasDemo?: boolean;
}

export const SECTION_REGISTRY = {
  memoryverse: {
    id: "memoryverse",
    displayName: "Main Character Slideshow",
    description:
      "A darkened room and a slide projector. One memory fills the wall at a time, and you talk them through it.",
    isPaid: false,
    contentSchema: memoryverseContentSchema,
    emptyContent: emptyMemoryverseContent,
    Editor: MemoryverseEditor,
    View: MemoryverseView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "digital-scrapbook": {
    id: "digital-scrapbook",
    displayName: "Scrapbook Era",
    description:
      "A handmade book on a sunlit desk. Pages turn with weight, and things are tucked into the pockets.",
    isPaid: false,
    contentSchema: digitalScrapbookContentSchema,
    emptyContent: emptyDigitalScrapbookContent,
    Editor: DigitalScrapbookEditor,
    View: DigitalScrapbookView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "love-letter": {
    id: "love-letter",
    displayName: "Love Letter, No Cap",
    description:
      "One sheet of stationery, sealed with wax. The ink writes itself on, one word at a time.",
    isPaid: false,
    contentSchema: loveLetterContentSchema,
    emptyContent: emptyLoveLetterContent,
    Editor: LoveLetterEditor,
    View: LoveLetterView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "open-when": {
    id: "open-when",
    displayName: "Open When You're In Your Feels",
    description:
      "A wooden keepsake box of sealed letters. Some open now; others refuse until the day, mood or place is right.",
    isPaid: false,
    contentSchema: openWhenContentSchema,
    emptyContent: emptyOpenWhenContent,
    Editor: OpenWhenEditor,
    View: OpenWhenView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "countdown-gift": {
    id: "countdown-gift",
    displayName: "Countdown Szn",
    description:
      "An advent calendar in gold leaf. One door a day, in order, and tomorrow's genuinely will not open early.",
    isPaid: false,
    contentSchema: countdownContentSchema,
    emptyContent: emptyCountdownContent,
    Editor: CountdownGiftEditor,
    View: CountdownGiftView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "memory-puzzle": {
    id: "memory-puzzle",
    displayName: "Core Memory Puzzle",
    description:
      "A wooden puzzle tipped onto a sunlit table. The photograph only appears once they've earned it — and something unlocks along the way.",
    isPaid: false,
    contentSchema: memoryPuzzleContentSchema,
    emptyContent: emptyMemoryPuzzleContent,
    Editor: MemoryPuzzleEditor,
    View: MemoryPuzzleView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "surprise-reveal-box": {
    id: "surprise-reveal-box",
    displayName: "The Unboxing Moment",
    description:
      "A box inside a box inside a box. Ribbon, paper, and something small in the way of each lid — then confetti, because here it's earned.",
    isPaid: false,
    contentSchema: surpriseBoxContentSchema,
    emptyContent: emptySurpriseBoxContent,
    Editor: SurpriseBoxEditor,
    View: SurpriseBoxView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "treasure-hunt": {
    id: "treasure-hunt",
    displayName: "Side Quest",
    description:
      "A map that unrolls under a lantern and draws its own route. Every stop asks something small and gives back a memory; the last one opens the chest.",
    isPaid: false,
    contentSchema: treasureHuntContentSchema,
    emptyContent: emptyTreasureHuntContent,
    Editor: TreasureHuntEditor,
    View: TreasureHuntView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "mothers-day-letter": {
    id: "mothers-day-letter",
    displayName: "Mom, You Ate",
    description:
      "Good stationery on a kitchen table in the morning. The ink arrives a word at a time, and watercolour flowers grow round the page as she reads.",
    isPaid: false,
    contentSchema: mothersDayContentSchema,
    emptyContent: emptyMothersDayContent,
    Editor: MothersDayLetterEditor,
    View: MothersDayLetterView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "win-you-back": {
    id: "win-you-back",
    displayName: "My Bad, Fr",
    description:
      "Six chapters of owning it — the trip-up, the replay, the things you should have done, and a plain letter at the end. Funny first, honest throughout, and it never asks to be forgiven.",
    isPaid: false,
    contentSchema: winYouBackContentSchema,
    emptyContent: emptyWinYouBackContent,
    Editor: WinYouBackEditor,
    View: WinYouBackView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "birthday-card": {
    id: "birthday-card",
    displayName: "Birthday Card That Slaps",
    description:
      "A handmade card that actually opens. Inside: an envelope with a letter tucked in it, and a cake you blow the candles out on by holding your breath against the screen.",
    isPaid: false,
    contentSchema: birthdayCardContentSchema,
    emptyContent: emptyBirthdayCardContent,
    Editor: BirthdayCardEditor,
    View: BirthdayCardView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "little-photobooth": {
    id: "little-photobooth",
    displayName: "Photo Dump Booth",
    description:
      "A vintage booth built for one person. They step inside, the camera counts down, and four or five of your photographs develop one at a time — then the finished strip is theirs to keep.",
    isPaid: false,
    contentSchema: littlePhotoboothContentSchema,
    emptyContent: emptyLittlePhotoboothContent,
    Editor: LittlePhotoboothEditor,
    View: LittlePhotoboothView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "little-things-bouquet": {
    id: "little-things-bouquet",
    displayName: "Lowkey Obsessed Bouquet",
    description:
      "Not just flowers — a bouquet of everything that reminds you of them. Flowers, tiny keepsakes and sweet little things, each with a note tucked inside, wrapped and tied for them to open.",
    isPaid: false,
    contentSchema: littleThingsBouquetContentSchema,
    emptyContent: emptyLittleThingsBouquetContent,
    Editor: LittleThingsBouquetEditor,
    View: LittleThingsBouquetView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  "my-red-flags": {
    id: "my-red-flags",
    displayName: "My Red Flags (I'm Healing)",
    description:
      "A notebook of the habits you're actually working on, one chapter each — the flag, where it comes from, what you're doing about it, and a small win. Not an apology. A plant grows as they read.",
    isPaid: false,
    contentSchema: redFlagsContentSchema,
    emptyContent: emptyRedFlagsContent,
    Editor: RedFlagsEditor,
    View: RedFlagsView,
    fullWidthEditor: true,
    hasDemo: true,
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- registry mixes templates with different content types
} satisfies Record<string, TemplateDefinition<any>>;

export type SectionTemplateId = keyof typeof SECTION_REGISTRY;

/**
 * Look up one of the ten experiences.
 *
 * This is what Personalized Website composes from, and the reason it is a separate
 * module from `registry.ts`: a website is itself a template, so if it read the
 * full registry it could contain another website, and that one another — an
 * infinite regress that no amount of UI guarding fixes properly. Here the
 * impossibility is structural. It also breaks what would otherwise be an import
 * cycle between the registry and the website that reads it.
 */
export function getSectionTemplate(
  id: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
): TemplateDefinition<any> | undefined {
  return SECTION_REGISTRY[id as SectionTemplateId];
}
