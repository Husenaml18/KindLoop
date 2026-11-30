import { STRIPS, type OrientationId, type StripStyle } from "./theme";
import { stripPhotos, type LittlePhotoboothContent } from "./schema";

/**
 * Where everything sits on the printed strip.
 *
 * Measured in *design units*, not pixels. The on-screen strip turns them into
 * percentages and container-query units; the download multiplies them by a
 * scale and draws them on a canvas. Because both read from this one function, the
 * image somebody saves is the strip they were looking at, not an approximation.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StripLayout {
  width: number;
  height: number;
  photos: (Box & { caption: Box | null })[];
  footer: {
    box: Box;
    title: Box | null;
    names: Box | null;
    date: Box | null;
  } | null;
  sprockets: Box[];
  /** Font sizes, in units. */
  type: { caption: number; title: number; names: number; date: number };
}

export interface LayoutInput {
  count: number;
  orientation: OrientationId;
  style: StripStyle;
  hasCaptions: boolean;
  footer: { title: boolean; names: boolean; date: boolean };
}

export function layoutStrip({ count, orientation, style, hasCaptions, footer }: LayoutInput): StripLayout {
  const n = Math.max(1, count);
  const vertical = orientation === "vertical";
  const sprocketMargin = style.sprockets ? 34 : 0;
  const edge = style.scallop ? 8 : 0;

  const type = vertical
    ? { caption: 30, title: 30, names: 34, date: 14 }
    : { caption: 26, title: 30, names: 34, date: 14 };

  const capH = hasCaptions ? (vertical ? 46 : 42) : 0;
  const gap = vertical ? 20 : 18;

  const footerLines = [footer.title && "title", footer.names && "names", footer.date && "date"].filter(Boolean) as (
    | "title"
    | "names"
    | "date"
  )[];
  const lineH = { title: 42, names: 44, date: 24 };
  const footerH = footerLines.length ? footerLines.reduce((s, l) => s + lineH[l], 0) + 34 : 0;

  let width: number;
  let height: number;
  const photos: StripLayout["photos"] = [];

  if (vertical) {
    width = 600;
    const side = 36 + sprocketMargin + edge;
    const top = 36 + edge;
    const pw = width - side * 2;
    const ph = Math.round(pw * 0.78);
    let y = top;
    for (let i = 0; i < n; i++) {
      photos.push({ x: side, y, w: pw, h: ph, caption: capH ? { x: side, y: y + ph + 4, w: pw, h: capH - 4 } : null });
      y += ph + capH + gap;
    }
    const contentBottom = y - gap;
    height = contentBottom + (footerH ? 18 + footerH : 30) + 26 + edge;
  } else {
    const side = 32 + edge;
    const top = 32 + sprocketMargin + edge;
    const ph = 420;
    const pw = Math.round(ph * 0.8);
    let x = side;
    for (let i = 0; i < n; i++) {
      photos.push({ x, y: top, w: pw, h: ph, caption: capH ? { x, y: top + ph + 4, w: pw, h: capH - 4 } : null });
      x += pw + gap;
    }
    width = x - gap + side;
    height = top + ph + capH + (footerH ? 14 + footerH : 22) + 24 + sprocketMargin + edge;
  }

  let footerOut: StripLayout["footer"] = null;
  if (footerH) {
    const last = photos[photos.length - 1];
    const fy = vertical ? last.y + last.h + capH + 18 : last.y + last.h + capH + 14;
    const fx = vertical ? photos[0].x : photos[0].x;
    const fw = vertical ? photos[0].w : width - photos[0].x * 2;
    let cursor = fy + 16;
    const slot = (l: "title" | "names" | "date") => {
      if (!footerLines.includes(l)) return null;
      const b = { x: fx, y: cursor, w: fw, h: lineH[l] };
      cursor += lineH[l];
      return b;
    };
    footerOut = {
      box: { x: fx, y: fy, w: fw, h: footerH },
      title: slot("title"),
      names: slot("names"),
      date: slot("date"),
    };
  }

  /* Film perforations down both long edges. */
  const sprockets: Box[] = [];
  if (style.sprockets) {
    if (vertical) {
      for (let y = 22; y + 22 < height - 10; y += 36) {
        sprockets.push({ x: 16, y, w: 18, h: 22 });
        sprockets.push({ x: width - 34, y, w: 18, h: 22 });
      }
    } else {
      for (let x = 22; x + 22 < width - 10; x += 36) {
        sprockets.push({ x, y: 16, w: 22, h: 18 });
        sprockets.push({ x, y: height - 34, w: 22, h: 18 });
      }
    }
  }

  return { width, height, photos, footer: footerOut, sprockets, type };
}

/**
 * Caption size for a given caption: the default, shrunk only when the line would
 * not fit. Caveat runs at roughly 0.42em per character.
 */
export function captionSize(text: string, box: Box, base: number): number {
  const fit = (box.w * 0.94) / Math.max(1, text.length * 0.42);
  return Math.max(15, Math.min(base, fit));
}

/**
 * The outline of a scalloped print, as an SVG path — usable both as `<path d>`
 * and as `new Path2D(d)` on the canvas.
 */
export function scallopPath(w: number, h: number, r = 8): string {
  const across = Math.max(2, Math.round((w - 2 * r) / (2 * r)));
  const down = Math.max(2, Math.round((h - 2 * r) / (2 * r)));
  const sx = (w - 2 * r) / across;
  const sy = (h - 2 * r) / down;
  const ry = sy / 2;
  const rx = sx / 2;
  let d = `M ${r} ${r}`;
  for (let i = 0; i < across; i++) d += ` a ${rx} ${r} 0 0 1 ${sx} 0`;
  for (let i = 0; i < down; i++) d += ` a ${r} ${ry} 0 0 1 0 ${sy}`;
  for (let i = 0; i < across; i++) d += ` a ${rx} ${r} 0 0 1 ${-sx} 0`;
  for (let i = 0; i < down; i++) d += ` a ${r} ${ry} 0 0 1 0 ${-sy}`;
  return d + " Z";
}

/** The paper and layout for a given gift, with `count` photo slots. */
export function stripLayoutFor(content: LittlePhotoboothContent, count: number) {
  const style = STRIPS[content.stripStyle] ?? STRIPS["warm-cream"];
  const photos = stripPhotos(content);
  return {
    style,
    layout: layoutStrip({
      count,
      orientation: content.orientation,
      style,
      hasCaptions: photos.some((p) => p.caption.trim()),
      footer: {
        title: Boolean(content.footerTitle.trim()),
        names: Boolean(content.names.trim()),
        date: Boolean(content.date.trim()),
      },
    }),
  };
}
