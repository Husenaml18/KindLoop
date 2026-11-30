import { captionSize, scallopPath, stripLayoutFor, type Box } from "./layout";
import { stripPhotos, type LittlePhotoboothContent } from "./schema";
import { FINISHES, type BlendLayer, type Finish } from "./theme";

/**
 * Drawing the strip as a single image the recipient can keep.
 *
 * Not a screenshot of the page. Capturing the DOM can't reproduce CSS filters and
 * blend modes reliably (and Safari's canvas has no `filter` at all), so the strip
 * is drawn again from scratch: same layout function, same finish numbers, with the
 * filters re-implemented per pixel exactly as the CSS Filter Effects spec defines
 * them. What they save is what they saw.
 */

export interface ExportResult {
  blob: Blob;
  /** Photographs that could not be loaded and were left as blank frames. */
  missing: number;
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* ---------- the CSS filter functions, as matrices ---------- */

type M3 = [number, number, number, number, number, number, number, number, number];

function grayscaleM(a: number): M3 {
  const k = 1 - a;
  return [
    0.2126 + 0.7874 * k, 0.7152 - 0.7152 * k, 0.0722 - 0.0722 * k,
    0.2126 - 0.2126 * k, 0.7152 + 0.2848 * k, 0.0722 - 0.0722 * k,
    0.2126 - 0.2126 * k, 0.7152 - 0.7152 * k, 0.0722 + 0.9278 * k,
  ];
}
function sepiaM(a: number): M3 {
  const k = 1 - a;
  return [
    0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k,
    0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k,
    0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k,
  ];
}
function saturateM(s: number): M3 {
  return [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
  ];
}

function softLight(b: number, s: number): number {
  if (s <= 0.5) return b - (1 - 2 * s) * b * (1 - b);
  const d = b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b);
  return b + (2 * s - 1) * (d - b);
}

function blend(b: number, s: number, mode: BlendLayer["mode"]): number {
  if (mode === "multiply") return b * s;
  if (mode === "screen") return b + s - b * s;
  return softLight(b, s);
}

/** Seeded, so a strip downloaded twice is the same strip. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function applyFinish(data: Uint8ClampedArray, f: Finish, seed: number) {
  const steps: M3[] = [];
  if (f.grayscale > 0) steps.push(grayscaleM(f.grayscale));
  if (f.sepia > 0) steps.push(sepiaM(f.sepia));
  if (f.saturate !== 1) steps.push(saturateM(f.saturate));
  const rand = prng(seed);
  const grain = f.grain * 0.2;
  const layers = f.layers.map((l) => ({ c: l.rgb.map((v) => v / 255) as [number, number, number], o: l.opacity, mode: l.mode }));

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;
    for (const m of steps) {
      const nr = m[0] * r + m[1] * g + m[2] * b;
      const ng = m[3] * r + m[4] * g + m[5] * b;
      const nb = m[6] * r + m[7] * g + m[8] * b;
      r = clamp(nr);
      g = clamp(ng);
      b = clamp(nb);
    }
    r = clamp((r - 0.5) * f.contrast + 0.5) * f.brightness;
    g = clamp((g - 0.5) * f.contrast + 0.5) * f.brightness;
    b = clamp((b - 0.5) * f.contrast + 0.5) * f.brightness;
    r = clamp(r);
    g = clamp(g);
    b = clamp(b);
    for (const l of layers) {
      r += (blend(r, l.c[0], l.mode) - r) * l.o;
      g += (blend(g, l.c[1], l.mode) - g) * l.o;
      b += (blend(b, l.c[2], l.mode) - b) * l.o;
    }
    const n = (rand() * 2 - 1) * grain;
    data[i] = clamp(r + n) * 255;
    data[i + 1] = clamp(g + n) * 255;
    data[i + 2] = clamp(b + n) * 255;
  }
}

/* ---------- loading photographs without tainting the canvas ---------- */

async function loadImage(url: string): Promise<{ img: HTMLImageElement; release: () => void } | null> {
  const viaTag = async (src: string, cors: boolean) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = src;
    await img.decode();
    return img;
  };
  try {
    return { img: await viaTag(url, true), release: () => {} };
  } catch {
    /* fall through */
  }
  /* The <img> on the page may have cached a response without CORS headers;
     a fresh fetch sidesteps that cache entry. */
  try {
    const res = await fetch(url, { mode: "cors", cache: "no-store" });
    if (!res.ok) return null;
    const objectUrl = URL.createObjectURL(await res.blob());
    const img = await viaTag(objectUrl, false);
    return { img, release: () => URL.revokeObjectURL(objectUrl) };
  } catch {
    return null;
  }
}

/* ---------- type ---------- */

function cssVarFont(root: Element, name: string, fallback: string): string {
  const v = getComputedStyle(root).getPropertyValue(name).trim();
  return v || fallback;
}

function drawSpaced(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, w) => a + w, 0) + spacing * Math.max(0, chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, cy);
    x += widths[i] + spacing;
  });
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, family: string, size: number, maxWidth: number, weight = "400") {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (s > 8 && ctx.measureText(text).width > maxWidth) {
    s -= 1;
    ctx.font = `${weight} ${s}px ${family}`;
  }
  return s;
}

/* ---------- the drawing ---------- */

function roundRect(ctx: CanvasRenderingContext2D, b: Box, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(b.x, b.y, b.w, b.h, r);
  else ctx.rect(b.x, b.y, b.w, b.h);
}

export async function renderStripImage(
  content: LittlePhotoboothContent,
  fontRoot: Element,
  scale = 2
): Promise<ExportResult> {
  const photos = stripPhotos(content);
  const finish = FINISHES[content.finish] ?? FINISHES["warm-vintage"];
  const { style, layout } = stripLayoutFor(content, Math.max(1, photos.length));
  const W = layout.width;
  const H = layout.height;

  const fonts = {
    serif: cssVarFont(fontRoot, "--font-fraunces", "Georgia, serif"),
    hand: cssVarFont(fontRoot, "--hw-messy", "cursive"),
    mono: cssVarFont(fontRoot, "--font-ibm-plex-mono", "monospace"),
  };
  try {
    await Promise.all([
      document.fonts.load(`500 30px ${fonts.serif}`),
      document.fonts.load(`400 30px ${fonts.hand}`),
      document.fonts.load(`400 14px ${fonts.mono}`),
    ]);
  } catch {
    /* system fallbacks are acceptable */
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  ctx.scale(scale, scale);

  /* the paper */
  const paperPath = style.scallop ? new Path2D(scallopPath(W, H)) : null;
  const grad = ctx.createLinearGradient(0, 0, W * 0.3, H);
  grad.addColorStop(0, style.paper);
  grad.addColorStop(0.6, style.paper);
  grad.addColorStop(1, style.paperEdge);
  ctx.fillStyle = grad;
  /* Square corners when not scalloped: the image is a JPEG then, and a JPEG
     has no transparency to round into. */
  if (paperPath) ctx.fill(paperPath);
  else ctx.fillRect(0, 0, W, H);

  /* paper fibre — a little noise on the sheet only */
  {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const rand = prng(97);
    const amp = style.fibre * 26;
    for (let i = 0; i < img.data.length; i += 4) {
      if (img.data[i + 3] === 0) continue;
      const n = (rand() * 2 - 1) * amp;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  for (const s of layout.sprockets) {
    ctx.fillStyle = "rgba(234,224,210,.82)";
    roundRect(ctx, s, Math.min(s.w, s.h) * 0.22);
    ctx.fill();
  }

  /* the photographs */
  let missing = 0;
  for (let i = 0; i < layout.photos.length; i++) {
    const box = layout.photos[i];
    const photo = photos[i];
    const pw = Math.round(box.w * scale);
    const ph = Math.round(box.h * scale);
    const loaded = photo ? await loadImage(photo.url) : null;

    if (!loaded) {
      missing += photo ? 1 : 0;
      ctx.fillStyle = "#2a2622";
      ctx.fillRect(box.x, box.y, box.w, box.h);
    } else {
      const off = document.createElement("canvas");
      off.width = pw;
      off.height = ph;
      const octx = off.getContext("2d")!;
      const { img } = loaded;
      /* object-fit: cover, with object-position at the focal point */
      const k = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
      const sw = pw / k;
      const sh = ph / k;
      const sx = (img.naturalWidth - sw) * (photo!.focusX / 100);
      const sy = (img.naturalHeight - sh) * (photo!.focusY / 100);
      octx.drawImage(img, sx, sy, sw, sh, 0, 0, pw, ph);
      loaded.release();

      let data: ImageData;
      try {
        data = octx.getImageData(0, 0, pw, ph);
      } catch {
        throw new Error("One of the photographs is hosted somewhere that doesn't allow it to be saved.");
      }
      applyFinish(data.data, finish, 1000 + i * 7919);
      octx.putImageData(data, 0, 0);

      /* the inset shadow the print has on screen */
      const v = octx.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.35, pw / 2, ph / 2, Math.max(pw, ph) * 0.72);
      v.addColorStop(0, "rgba(20,16,12,0)");
      v.addColorStop(1, "rgba(20,16,12,.24)");
      octx.fillStyle = v;
      octx.fillRect(0, 0, pw, ph);

      ctx.drawImage(off, box.x, box.y, box.w, box.h);
    }

    ctx.strokeStyle = style.frame;
    ctx.lineWidth = 1;
    ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);

    const caption = photo?.caption.trim();
    if (box.caption && caption) {
      const size = captionSize(caption, box.caption, layout.type.caption);
      fitFont(ctx, caption, fonts.hand, size, box.caption.w * 0.96);
      ctx.fillStyle = style.inkSoft;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(caption, box.caption.x + box.caption.w / 2, box.caption.y + box.caption.h / 2);
    }
  }

  /* the printed footer */
  const f = layout.footer;
  if (f) {
    ctx.textBaseline = "middle";
    if (f.title) {
      const text = content.footerTitle.trim().toUpperCase();
      const size = fitFont(ctx, text, fonts.serif, layout.type.title, f.title.w * 0.8, "500");
      ctx.fillStyle = style.ink;
      drawSpaced(ctx, text, f.title.x + f.title.w / 2, f.title.y + f.title.h / 2, size * 0.16);
    }
    if (f.names) {
      fitFont(ctx, content.names.trim(), fonts.hand, layout.type.names, f.names.w * 0.96);
      ctx.fillStyle = style.ink;
      ctx.textAlign = "center";
      ctx.fillText(content.names.trim(), f.names.x + f.names.w / 2, f.names.y + f.names.h / 2);
    }
    if (f.date) {
      const text = content.date.trim().toUpperCase();
      const size = fitFont(ctx, text, fonts.mono, layout.type.date, f.date.w * 0.8);
      ctx.fillStyle = style.inkSoft;
      drawSpaced(ctx, text, f.date.x + f.date.w / 2, f.date.y + f.date.h / 2, size * 0.24);
    }
  }

  /* JPEG keeps a phone-sized download to about a megabyte. The scalloped
     print needs transparency around its edge, so it is WebP (lossy, with
     alpha) — browsers that can't encode WebP hand back a PNG instead, which
     the caller names by the blob's actual type. */
  const type = style.scallop ? "image/webp" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
  if (!blob) throw new Error("Couldn't create the image.");
  return { blob, missing };
}
