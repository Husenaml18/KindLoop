import { libraryItem, type Zone } from "./library";
import type { BouquetElement } from "./schema";

/**
 * How a florist would place things — deterministically.
 *
 * The bouquet canvas is 400 × 520 units. Everything is gathered to one binding
 * point where the ribbon ties; flowers fill the dome at the back, small things on
 * picks sit through the middle, and keepsakes perch in the front of the wrap.
 *
 * New objects take the next free slot for their kind, in an order chosen so the
 * bouquet grows outward from a centre and stays balanced left-to-right at every
 * count. No randomness anywhere: the same bouquet always arranges the same way,
 * on the server and in the browser.
 */

export const W = 400;
export const H = 520;
/** Where the stems meet and the ribbon ties. */
export const BIND = { x: 200, y: 420 };

type Slot = { x: number; y: number };

/* Percent of the canvas. Ordered centre-out, alternating sides. */
const SLOTS: Record<Zone, Slot[]> = {
  back: [
    { x: 50, y: 24 }, { x: 33, y: 28 }, { x: 67, y: 28 }, { x: 42, y: 16 }, { x: 58, y: 16 },
    { x: 20, y: 38 }, { x: 80, y: 38 }, { x: 26, y: 20 }, { x: 74, y: 20 }, { x: 50, y: 36 },
  ],
  middle: [
    { x: 40, y: 42 }, { x: 61, y: 42 }, { x: 27, y: 48 }, { x: 73, y: 48 }, { x: 50, y: 49 },
    { x: 35, y: 35 }, { x: 65, y: 35 },
  ],
  front: [{ x: 50, y: 57 }, { x: 31, y: 56 }, { x: 69, y: 56 }, { x: 18, y: 52 }, { x: 82, y: 52 }],
  accent: [{ x: 21, y: 22 }, { x: 79, y: 22 }, { x: 50, y: 10 }, { x: 12, y: 42 }, { x: 88, y: 42 }],
};

const PREFERENCE: Record<Zone, Zone[]> = {
  back: ["back", "middle", "accent"],
  middle: ["middle", "back", "front"],
  front: ["front", "middle"],
  accent: ["accent", "back", "middle"],
};

const LAYER: Record<Zone, number> = { back: 1, middle: 2, front: 3, accent: 2 };

const near = (a: Slot, b: Slot) => Math.abs(a.x - b.x) < 7 && Math.abs(a.y - b.y) < 6;

/** A gentle lean away from the centre, the way stems fan out. */
const leanFor = (x: number) => Math.round((x - 50) * 0.45);

export function placeFor(type: string, taken: Slot[], index: number): Pick<BouquetElement, "x" | "y" | "rotation" | "layer" | "scale"> {
  const item = libraryItem(type);
  const zone: Zone = item?.zone ?? "middle";
  for (const z of PREFERENCE[zone]) {
    const slot = SLOTS[z].find((s) => !taken.some((t) => near(s, t)));
    if (slot) return { x: slot.x, y: slot.y, rotation: leanFor(slot.x), layer: LAYER[zone], scale: 1 };
  }
  /* Every slot used: settle onto a golden-angle spiral inside the dome. */
  const a = index * 2.39996;
  const r = 6 + (index % 7) * 3;
  const x = Math.round(Math.max(14, Math.min(86, 50 + Math.cos(a) * r * 1.3)));
  const y = Math.round(Math.max(12, Math.min(56, 34 + Math.sin(a) * r)));
  return { x, y, rotation: leanFor(x), layer: LAYER[zone], scale: 0.9 };
}

/** Re-place every element from scratch, in their current order. */
export function tidy(elements: BouquetElement[]): BouquetElement[] {
  const taken: Slot[] = [];
  return elements.map((el, i) => {
    const p = placeFor(el.type, taken, i);
    taken.push(p);
    return { ...el, ...p };
  });
}

/** Back to front, then top to bottom — the paint order. */
export function paintOrder(elements: BouquetElement[]): BouquetElement[] {
  return [...elements].sort((a, b) => a.layer - b.layer || a.y - b.y);
}

/** Keep things inside the bouquet's silhouette. */
export function clampPosition(x: number, y: number) {
  return { x: Math.round(Math.max(10, Math.min(90, x))), y: Math.round(Math.max(8, Math.min(64, y))) };
}

/**
 * The stem from a flower head (or the pick under a small object) down to the
 * binding — a soft curve that bows outward, so stems read as gathered, not ruled.
 */
export function stemPath(xPct: number, yPct: number, drop: number): string {
  const x = (xPct / 100) * W;
  const y = (yPct / 100) * H + drop;
  const bow = (x - BIND.x) * 0.35;
  const c1x = x - bow * 0.2;
  const c1y = y + (BIND.y - y) * 0.45;
  const c2x = BIND.x + bow * 0.5;
  const c2y = BIND.y - 40;
  return `M ${x.toFixed(1)} ${y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${BIND.x} ${BIND.y + 18}`;
}
