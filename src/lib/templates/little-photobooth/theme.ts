/**
 * The Little Photobooth — the look.
 *
 * Everything here is a *material*: the photo paper, the film, the chemistry that
 * turns a grey rectangle into a face. Nothing is a UI colour.
 *
 * A finish is written as numbers rather than as a CSS string, because the same
 * treatment has to happen twice: once in the browser as CSS filters and blend
 * layers, and once, pixel by pixel, on a canvas when the recipient downloads the
 * strip. Two descriptions of one look would drift; one set of numbers can't.
 *
 * Not a client module — the schema imports the ids on the server.
 */

/* ------------------------------------------------------------------ */
/* The booth                                                           */
/* ------------------------------------------------------------------ */

export const BOOTH = {
  ivory: "#F5EFE5",
  cream: "#EAE0D2",
  espresso: "#302923",
  burgundy: "#783D46",
  burgundyDeep: "#4E242B",
  rose: "#C38E91",
  taupe: "#A89583",
  film: "#1E1D1B",
  /** Tungsten bulbs and the sign — the only bright thing in the room. */
  glow: "#F2C886",
  glowSoft: "rgba(242,200,134,.32)",
} as const;

/* ------------------------------------------------------------------ */
/* Finishes — what happens to the photographs                          */
/* ------------------------------------------------------------------ */

export const FINISH_IDS = ["classic-bw", "warm-vintage", "blush-film", "original-colour"] as const;
export type FinishId = (typeof FINISH_IDS)[number];

/** A colour laid over the photograph, the way CSS `mix-blend-mode` does it. */
export interface BlendLayer {
  rgb: readonly [number, number, number];
  opacity: number;
  mode: "soft-light" | "multiply" | "screen";
}

export interface Finish {
  id: FinishId;
  label: string;
  blurb: string;
  /** CSS filter amounts, applied in this order: grayscale → sepia → saturate → contrast → brightness. */
  grayscale: number;
  sepia: number;
  saturate: number;
  contrast: number;
  brightness: number;
  layers: readonly BlendLayer[];
  /** Film grain strength, 0–1. */
  grain: number;
  /** Two colours for the picker swatch. */
  swatch: readonly [string, string];
}

export const FINISHES: Record<FinishId, Finish> = {
  "classic-bw": {
    id: "classic-bw",
    label: "Classic black & white",
    blurb: "Rich blacks, soft whites — the booth at the end of the pier.",
    grayscale: 1,
    sepia: 0,
    saturate: 1,
    contrast: 1.22,
    brightness: 1.04,
    layers: [
      /* whites that are paper, not screen */
      { rgb: [246, 242, 234], opacity: 0.38, mode: "multiply" },
    ],
    grain: 0.16,
    swatch: ["#1E1D1B", "#E9E6E0"],
  },
  "warm-vintage": {
    id: "warm-vintage",
    label: "Warm vintage",
    blurb: "Sepia undertones and golden highlights, like it sat in a drawer for years.",
    grayscale: 0,
    sepia: 0.38,
    saturate: 0.9,
    contrast: 1.06,
    brightness: 1.03,
    layers: [
      { rgb: [214, 164, 92], opacity: 0.42, mode: "soft-light" },
      /* muted, warm shadows */
      { rgb: [58, 36, 22], opacity: 0.32, mode: "screen" },
    ],
    grain: 0.12,
    swatch: ["#6B4A2E", "#E6C891"],
  },
  "blush-film": {
    id: "blush-film",
    label: "Blush film",
    blurb: "A dusty rose cast and cream highlights. Soft, never sugary.",
    grayscale: 0,
    sepia: 0.12,
    saturate: 0.84,
    contrast: 0.96,
    brightness: 1.05,
    layers: [
      { rgb: [195, 142, 145], opacity: 0.58, mode: "soft-light" },
      /* rose in the highlights, cream in the whites — a cast, not a filter */
      { rgb: [242, 214, 210], opacity: 0.3, mode: "multiply" },
      { rgb: [120, 61, 70], opacity: 0.16, mode: "screen" },
    ],
    grain: 0.1,
    swatch: ["#783D46", "#EBCFC8"],
  },
  "original-colour": {
    id: "original-colour",
    label: "Original colour",
    blurb: "Their colours, as they were — with a little grain and warm paper.",
    grayscale: 0,
    sepia: 0,
    saturate: 1.04,
    contrast: 1.05,
    brightness: 1,
    layers: [{ rgb: [245, 239, 229], opacity: 0.16, mode: "soft-light" }],
    grain: 0.08,
    swatch: ["#3F6B8C", "#E8B04B"],
  },
};

export function filterCss(f: Finish): string {
  return `grayscale(${f.grayscale}) sepia(${f.sepia}) saturate(${f.saturate}) contrast(${f.contrast}) brightness(${f.brightness})`;
}

/* ------------------------------------------------------------------ */
/* Strip papers                                                        */
/* ------------------------------------------------------------------ */

export const STRIP_IDS = ["classic-white", "warm-cream", "dark-film", "scalloped"] as const;
export type StripId = (typeof STRIP_IDS)[number];

export interface StripStyle {
  id: StripId;
  label: string;
  blurb: string;
  paper: string;
  /** The paper's edge, for a faint gradient so it reads as a sheet, not a fill. */
  paperEdge: string;
  ink: string;
  inkSoft: string;
  /** Hairline around each photograph. */
  frame: string;
  sprockets: boolean;
  scallop: boolean;
  /** Paper texture strength. */
  fibre: number;
}

export const STRIPS: Record<StripId, StripStyle> = {
  "classic-white": {
    id: "classic-white",
    label: "Classic white",
    blurb: "The border every booth print had.",
    paper: "#F8F6F1",
    paperEdge: "#ECE8DF",
    ink: "#1E1D1B",
    inkSoft: "#6D6760",
    frame: "rgba(30,29,27,.10)",
    sprockets: false,
    scallop: false,
    fibre: 0.05,
  },
  "warm-cream": {
    id: "warm-cream",
    label: "Warm cream paper",
    blurb: "Heavier stock, gone a shade warmer with age.",
    paper: "#EAE0D2",
    paperEdge: "#DCCDB8",
    ink: "#302923",
    inkSoft: "#7F6E5E",
    frame: "rgba(48,41,35,.12)",
    sprockets: false,
    scallop: false,
    fibre: 0.08,
  },
  "dark-film": {
    id: "dark-film",
    label: "Dark film",
    blurb: "Printed straight onto the negative strip, sprocket holes and all.",
    paper: "#1E1D1B",
    paperEdge: "#151413",
    ink: "#EAE0D2",
    inkSoft: "#A89583",
    frame: "rgba(234,224,210,.10)",
    sprockets: true,
    scallop: false,
    fibre: 0.07,
  },
  scalloped: {
    id: "scalloped",
    label: "Vintage scalloped",
    blurb: "Deckled edges, like prints from a 1950s chemist.",
    paper: "#F5EFE5",
    paperEdge: "#E7DCCB",
    ink: "#302923",
    inkSoft: "#8B7766",
    frame: "rgba(48,41,35,.10)",
    sprockets: false,
    scallop: true,
    fibre: 0.07,
  },
};

export const ORIENTATION_IDS = ["vertical", "horizontal"] as const;
export type OrientationId = (typeof ORIENTATION_IDS)[number];

/* ------------------------------------------------------------------ */
/* Type                                                                 */
/* ------------------------------------------------------------------ */

export const SERIF = "var(--font-fraunces), Georgia, serif";
export const SANS = "var(--font-space-grotesk), system-ui, sans-serif";
export const MONO = "var(--font-ibm-plex-mono), ui-monospace, monospace";
/** Caveat — restrained handwriting, from letterFonts (`--hw-messy`). */
export const HAND = "var(--hw-messy), 'Caveat', cursive";

/** Character limits — shared by the schema and the editor's `maxLength`. */
export const LIMITS = {
  caption: 50,
  footerTitle: 40,
  names: 60,
  date: 40,
  message: 500,
  url: 600,
} as const;
