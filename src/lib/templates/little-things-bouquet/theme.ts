/**
 * The Little Things Bouquet — the look.
 *
 * A florist's counter, not a screen: wrapping papers you could buy by the sheet,
 * ribbon off a spool, a kraft tag on string. Everything is a material.
 *
 * Wrapping papers are written as small SVG tiles rather than CSS, because the
 * same paper has to appear in two places — the HTML cover that folds open, and
 * the SVG bouquet (which is also what gets saved as an image). A data-URI tile
 * works identically in both, and survives being drawn onto a canvas.
 *
 * Not a client module — the schema imports the ids on the server.
 */

export const PALETTE = {
  ivory: "#F7F1E8",
  sage: "#87977A",
  olive: "#A5AA83",
  rose: "#C58D91",
  burgundy: "#783E4B",
  butter: "#E6CC88",
  brown: "#806451",
  forest: "#354638",
  /** The line every illustration is drawn with — warm, never black. */
  ink: "#3B2E26",
  table: "#EFE6D8",
} as const;

export const SERIF = "var(--font-fraunces), Georgia, serif";
export const SANS = "var(--font-space-grotesk), system-ui, sans-serif";
export const MONO = "var(--font-ibm-plex-mono), ui-monospace, monospace";
/** Caveat, from letterFonts (`--hw-messy`). */
export const HAND = "var(--hw-messy), 'Caveat', 'Segoe Print', cursive";

/* ------------------------------------------------------------------ */
/* Wrapping paper                                                      */
/* ------------------------------------------------------------------ */

export const WRAP_IDS = ["classic-kraft", "vintage-cream", "botanical-print", "romantic-blush"] as const;
export type WrapId = (typeof WRAP_IDS)[number];

export interface Wrap {
  id: WrapId;
  label: string;
  blurb: string;
  /** Base colour of the sheet. */
  paper: string;
  /** The darker sheet behind, so the cone has depth. */
  back: string;
  /** The inside of the paper, seen when it folds open. */
  lining: string;
  /** Fold lines and edges. */
  edge: string;
  /** A small repeating SVG tile (without the outer <svg>), drawn over `paper`. */
  tile: string;
  tileSize: number;
}

const svgTile = (size: number, body: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>${body}</svg>`;

export const WRAPS: Record<WrapId, Wrap> = {
  "classic-kraft": {
    id: "classic-kraft",
    label: "Classic kraft",
    blurb: "Brown paper from the roll, the way the market stall does it.",
    paper: "#B8906A",
    back: "#9C7652",
    lining: "#C9A47E",
    edge: "#7E5B3E",
    tileSize: 36,
    tile: svgTile(
      36,
      "<circle cx='5' cy='7' r='.9' fill='#7a5638' opacity='.35'/><circle cx='22' cy='3' r='.6' fill='#e3c7a3' opacity='.45'/><circle cx='29' cy='19' r='.8' fill='#7a5638' opacity='.3'/><circle cx='12' cy='27' r='.6' fill='#e3c7a3' opacity='.4'/><path d='M0 15 Q18 13 36 16' stroke='#8f6a48' stroke-width='.5' fill='none' opacity='.35'/><path d='M0 31 Q18 33 36 30' stroke='#d2b18c' stroke-width='.4' fill='none' opacity='.35'/>"
    ),
  },
  "vintage-cream": {
    id: "vintage-cream",
    label: "Vintage cream",
    blurb: "Heavy cream stock with faint sprigs, like an old seed catalogue.",
    paper: "#EFE4D1",
    back: "#DCCDB4",
    lining: "#F7F1E8",
    edge: "#B9A585",
    tileSize: 48,
    tile: svgTile(
      48,
      "<g stroke='#a89272' stroke-width='.7' fill='none' opacity='.45'><path d='M10 30 q4 -9 10 -12'/><path d='M14 25 q-4 -2 -6 -6'/><path d='M17 21 q4 -3 4 -8'/></g><circle cx='36' cy='10' r='.8' fill='#b59f7c' opacity='.5'/><circle cx='40' cy='40' r='.7' fill='#b59f7c' opacity='.4'/>"
    ),
  },
  "botanical-print": {
    id: "botanical-print",
    label: "Botanical print",
    blurb: "An illustrated paper of leaves and small blooms in muted greens.",
    paper: "#E8E0C9",
    back: "#CFC6A9",
    lining: "#F3EEDF",
    edge: "#8F9372",
    tileSize: 64,
    tile: svgTile(
      64,
      "<g fill='none' stroke='#5f6d53' stroke-width='.9' opacity='.7'><path d='M8 52 Q16 36 30 30'/><path d='M40 18 Q48 10 58 8'/></g><g opacity='.85'><ellipse cx='14' cy='44' rx='5' ry='2.4' fill='#87977A' transform='rotate(-40 14 44)'/><ellipse cx='22' cy='35' rx='5' ry='2.4' fill='#A5AA83' transform='rotate(-25 22 35)'/><ellipse cx='48' cy='12' rx='4.5' ry='2.1' fill='#87977A' transform='rotate(-20 48 12)'/><circle cx='31' cy='29' r='3.2' fill='#C58D91'/><circle cx='31' cy='29' r='1.1' fill='#E6CC88'/><circle cx='58' cy='8' r='2.6' fill='#E6CC88'/><circle cx='52' cy='50' r='2.2' fill='#783E4B' opacity='.7'/><ellipse cx='46' cy='54' rx='4' ry='1.8' fill='#A5AA83' transform='rotate(30 46 54)'/></g>"
    ),
  },
  "romantic-blush": {
    id: "romantic-blush",
    label: "Romantic blush",
    blurb: "Dusty rose with ivory pinstripe — soft, not sugary.",
    paper: "#D4A6A3",
    back: "#BD8B89",
    lining: "#F4E8E0",
    edge: "#9C6A6C",
    tileSize: 28,
    tile: svgTile(
      28,
      "<path d='M7 0 V28' stroke='#f7f1e8' stroke-width='.6' opacity='.5'/><path d='M21 0 V28' stroke='#f7f1e8' stroke-width='.3' opacity='.45'/><circle cx='14' cy='14' r='.9' fill='#f7f1e8' opacity='.6'/>"
    ),
  },
};

export function tileUrl(w: Wrap): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(w.tile)}`;
}

/* ------------------------------------------------------------------ */
/* Ribbon                                                              */
/* ------------------------------------------------------------------ */

export const RIBBON_STYLE_IDS = ["satin", "fabric-bow", "thin-vintage", "twine"] as const;
export type RibbonStyleId = (typeof RIBBON_STYLE_IDS)[number];

export const RIBBON_STYLES: Record<RibbonStyleId, { label: string; blurb: string }> = {
  satin: { label: "Classic satin", blurb: "A wide band with a sheen and generous loops." },
  "fabric-bow": { label: "Soft fabric bow", blurb: "A full, slightly crumpled cotton bow." },
  "thin-vintage": { label: "Thin vintage ribbon", blurb: "Narrow, with long trailing tails." },
  twine: { label: "Twisted twine", blurb: "Garden string, knotted twice." },
};

export const RIBBON_COLOUR_IDS = ["burgundy", "ivory", "sage", "butter", "dusty-rose", "forest", "brown"] as const;
export type RibbonColourId = (typeof RIBBON_COLOUR_IDS)[number];

export const RIBBON_COLOURS: Record<RibbonColourId, { label: string; hex: string; shade: string; shine: string }> = {
  burgundy: { label: "Burgundy", hex: "#783E4B", shade: "#55293A", shine: "#A35F6B" },
  ivory: { label: "Ivory", hex: "#F3EBDD", shade: "#D6C9B3", shine: "#FFFFFF" },
  sage: { label: "Sage", hex: "#87977A", shade: "#66755B", shine: "#A9B79C" },
  butter: { label: "Butter", hex: "#E6CC88", shade: "#C6A964", shine: "#F5E3B0" },
  "dusty-rose": { label: "Dusty rose", hex: "#C58D91", shade: "#A36F74", shine: "#E0B3B5" },
  forest: { label: "Forest", hex: "#354638", shade: "#232F25", shine: "#566B59" },
  brown: { label: "Warm brown", hex: "#806451", shade: "#5E4839", shine: "#A3876F" },
};

/* ------------------------------------------------------------------ */
/* Flower and object colours                                           */
/* ------------------------------------------------------------------ */

/** Colours an object may come in. Each library entry lists which it supports. */
export const COLOUR_IDS = [
  "burgundy",
  "rose",
  "blush",
  "butter",
  "ivory",
  "coral",
  "lilac",
  "sky",
  "peach",
  "sage",
] as const;
export type ColourId = (typeof COLOUR_IDS)[number];

export const COLOURS: Record<ColourId, { label: string; hex: string; deep: string; light: string }> = {
  burgundy: { label: "Burgundy", hex: "#8A4252", deep: "#5E2A38", light: "#B06C79" },
  rose: { label: "Dusty rose", hex: "#C58D91", deep: "#9C6468", light: "#E2B9BA" },
  blush: { label: "Blush", hex: "#E8C2BC", deep: "#C99891", light: "#F6E1DC" },
  butter: { label: "Butter", hex: "#E6CC88", deep: "#C4A45A", light: "#F4E4B5" },
  ivory: { label: "Ivory", hex: "#F5EEE2", deep: "#D8CBB6", light: "#FFFFFF" },
  coral: { label: "Coral", hex: "#E09A7A", deep: "#B8704F", light: "#F1C0A8" },
  lilac: { label: "Lilac", hex: "#A99AC2", deep: "#7D6E99", light: "#CEC4DF" },
  sky: { label: "Cornflower", hex: "#7E9CC4", deep: "#56739A", light: "#AFC3DD" },
  peach: { label: "Peach", hex: "#EBB48D", deep: "#C78A62", light: "#F6D4BB" },
  sage: { label: "Sage", hex: "#9FAE90", deep: "#728266", light: "#C3CEB7" },
};

/* ------------------------------------------------------------------ */
/* Limits — shared by the schema and the editor's maxLength            */
/* ------------------------------------------------------------------ */

export const LIMITS = {
  note: 160,
  initials: 4,
  recipientName: 40,
  tagText: 28,
  finalMessage: 600,
  elements: 15,
} as const;
