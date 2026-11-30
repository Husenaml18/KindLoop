"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { caveat } from "@/app/letterFonts";
import { Flap, Fold } from "@/lib/engines/paper";
import { Grain } from "@/lib/engines/scene/ambient";
import { H, W } from "./arrange";
import { ART_SCALE, Bouquet } from "./Bouquet";
import { libraryItem } from "./library";
import type { BouquetElement, LittleThingsBouquetContent } from "./schema";
import { HAND, MONO, PALETTE, RIBBON_COLOURS, SANS, SERIF, WRAPS, tileUrl } from "./theme";

/**
 * The Little Things Bouquet — what the recipient gets.
 *
 * A wrapped bouquet on the counter. They untie the ribbon, the paper folds down
 * on its hinge, and everything settles in. Then it is theirs to explore: every
 * little thing can be tapped, and the ones with something to say unfold a paper
 * tag on a string. One more card waits at the end, never behind a wall of taps.
 *
 * In the editor (`embedded`) it starts unwrapped, so the sender can look and tap
 * without sitting through the opening every time they change something.
 */

type Scene = "wrapped" | "untie" | "open" | "explore";

const RM_QUERY = "(prefers-reduced-motion: reduce)";
/**
 * Reduced motion, without a hydration mismatch: the server can't know the
 * preference, so the first render always says "no", and the browser's real
 * answer arrives straight after — rather than disagreeing mid-hydration the way
 * reading it directly does.
 */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(RM_QUERY);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(RM_QUERY).matches,
    () => false
  );
}

export function LittleThingsBouquetView({
  content,
  embedded = false,
}: {
  content: LittleThingsBouquetContent;
  embedded?: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const elements = content.elements.filter((e) => libraryItem(e.type));
  const hasThings = elements.length > 0;
  const withNotes = elements.filter((e) => e.note.trim());
  const name = content.recipientName.trim();
  const finalMessage = content.finalMessage.trim();

  const [scene, setScene] = useState<Scene>(embedded ? "explore" : "wrapped");
  const [selected, setSelected] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [cardOpen, setCardOpen] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  /* untie → open → explore, each beat short; reduced motion skips the theatre */
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (scene === "untie") t = setTimeout(() => setScene("open"), reduced ? 50 : 650);
    else if (scene === "open") t = setTimeout(() => setScene("explore"), reduced ? 150 : 1250);
    return () => clearTimeout(t);
  }, [scene, reduced]);

  const unwrap = () => setScene("untie");
  const rewrap = () => {
    setSelected(null);
    setFound([]);
    setCardOpen(false);
    setScene("wrapped");
  };

  const select = (id: string) => {
    if (scene !== "explore") return;
    setSelected((cur) => (cur === id ? null : id));
    const el = elements.find((e) => e.id === id);
    if (el?.note.trim()) setFound((f) => (f.includes(id) ? f : [...f, id]));
  };

  const revealed = scene === "open" || scene === "explore";
  const current = elements.find((e) => e.id === selected) ?? null;

  const width = embedded
    ? "min(100%, 440px)"
    : scene === "explore"
      ? "min(460px, 94vw, calc((100dvh - 190px) * 0.77))"
      : "min(420px, 88vw, calc((100dvh - 330px) * 0.77))";

  return (
    <div
      ref={rootRef}
      className={`${caveat.variable} relative flex w-full flex-col items-center overflow-x-hidden`}
      style={{
        minHeight: embedded ? "100%" : "100dvh",
        background: `radial-gradient(ellipse 70% 50% at 50% 30%, #FBF6EE 0%, ${PALETTE.table} 55%, #E4D8C5 100%)`,
        color: PALETTE.ink,
        fontFamily: SANS,
        paddingTop: embedded ? 20 : 80,
        paddingBottom: 40,
      }}
    >
      <Grain opacity={0.08} blend="multiply" />

      {scene !== "explore" && (
        <p className="relative m-0 px-5 text-center" style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: ".26em", color: PALETTE.brown }}>
          {name ? `FOR ${name.toUpperCase()}` : "A LITTLE BOUQUET"}
        </p>
      )}

      {/* ---------------- the bouquet ---------------- */}
      <motion.div
        className="relative mt-4 px-2"
        style={{ width, perspective: 1300 }}
        initial={embedded || reduced ? false : { opacity: 0, y: 14, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <Bouquet
          content={content}
          revealed={revealed}
          reduced={reduced}
          selectedId={selected}
          onSelect={select}
          svgRef={svgRef}
        />

        {/* the top of the paper, folded over everything until it's opened */}
        {(scene === "wrapped" || scene === "untie" || scene === "open") && (
          <Cover content={content} untied={scene !== "wrapped"} open={scene === "open"} reduced={reduced} />
        )}

        {/* a note on a string */}
        <AnimatePresence>
          {scene === "explore" && current && current.note.trim() && (
            <NoteTag key={current.id} el={current} onClose={() => setSelected(null)} reduced={reduced} />
          )}
        </AnimatePresence>
      </motion.div>

      {/* ---------------- below the bouquet ---------------- */}
      {scene !== "explore" ? (
        <div className="relative mt-5 flex max-w-[460px] flex-col items-center px-5 text-center">
          <h1 className="m-0" style={{ fontFamily: SERIF, fontWeight: 400, fontSize: "clamp(24px, 6.2vw, 36px)", lineHeight: 1.15, textWrap: "balance" }}>
            A little something, made of little things.
          </h1>
          {hasThings || embedded ? (
            <>
              <p className="m-0 mt-2" style={{ fontSize: 15, lineHeight: 1.55, color: "#6E5B4C" }}>
                There’s a little story tucked into every corner.
              </p>
              <button
                type="button"
                onClick={unwrap}
                disabled={scene !== "wrapped"}
                className="mt-5 cursor-pointer rounded-full px-7 disabled:cursor-default disabled:opacity-60"
                style={{ minHeight: 50, background: PALETTE.forest, color: PALETTE.ivory, border: "none", fontFamily: MONO, fontSize: 12, letterSpacing: ".2em" }}
              >
                UNWRAP YOUR BOUQUET
              </button>
            </>
          ) : (
            <>
              <p className="m-0 mt-2" style={{ fontSize: 15, lineHeight: 1.55, color: "#6E5B4C" }}>
                This bouquet is still being gathered. Check back soon.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center rounded-full px-6 no-underline"
                style={{ minHeight: 46, border: `1px solid rgba(59,46,38,.3)`, color: PALETTE.ink, fontSize: 14 }}
              >
                Visit Kindloop
              </Link>
            </>
          )}
        </div>
      ) : (
        <Explore
          embedded={embedded}
          reduced={reduced}
          hasThings={hasThings}
          notes={withNotes.length}
          found={found.length}
          finalMessage={finalMessage}
          cardOpen={cardOpen}
          onOpenCard={() => {
            setSelected(null);
            setCardOpen(true);
          }}
          onReplay={rewrap}
          svgRef={svgRef}
          name={name}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The paper over the top, and the ribbon holding it shut              */
/* ------------------------------------------------------------------ */

function Cover({
  content,
  untied,
  open,
  reduced,
}: {
  content: LittleThingsBouquetContent;
  untied: boolean;
  open: boolean;
  reduced: boolean;
}) {
  const wrap = WRAPS[content.wrappingStyle] ?? WRAPS["vintage-cream"];
  const ribbon = RIBBON_COLOURS[content.ribbonColour] ?? RIBBON_COLOURS.burgundy;
  const paper = `url("${tileUrl(wrap)}"), linear-gradient(180deg, ${wrap.paper}, ${wrap.back})`;

  return (
    /* Flipped, so the engine's top-hinged Flap is hinged at the bottom edge —
       where the paper meets the cone — and folds down towards them. */
    <div
      className="pointer-events-none absolute"
      style={{ left: "9%", right: "9%", top: "7%", height: `${(296 / H) * 100 - 7}%`, transform: "rotate(180deg)", transformStyle: "preserve-3d" }}
    >
      <Flap open={open && !reduced} lining={`linear-gradient(0deg, ${wrap.lining}, ${wrap.paper})`} duration={1.1} className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: paper,
            backgroundSize: `${wrap.tileSize}px ${wrap.tileSize}px, auto`,
            /* flipped: this is the rounded, gathered top of the bundle */
            borderRadius: "6px 6px 50% 50% / 6px 6px 62% 62%",
            boxShadow: "inset 0 -18px 30px rgba(0,0,0,.08), 0 -2px 0 rgba(0,0,0,.05)",
            border: `1px solid ${wrap.edge}`,
            opacity: open && reduced ? 0 : 1,
            transition: "opacity .2s",
          }}
        >
          {/* gathered pleats */}
          {[22, 38, 62, 78].map((x) => (
            <span key={x} className="absolute bottom-[8%] top-[30%]" style={{ left: `${x}%`, width: 1, background: wrap.edge, opacity: 0.35 }} />
          ))}
          {/* the sash */}
          <motion.span
            className="absolute inset-y-0 left-1/2"
            style={{ width: 14, marginLeft: -7, background: ribbon.hex, boxShadow: `inset 3px 0 0 ${ribbon.shine}55`, transformOrigin: "50% 100%" }}
            initial={false}
            animate={{ scaleY: untied ? 0 : 1, opacity: untied ? 0 : 1 }}
            transition={{ duration: reduced ? 0.05 : 0.5, ease: [0.5, 0, 0.6, 1] }}
          />
        </div>
      </Flap>
      {/* the bow on the sash — loops pull through, then it's gone */}
      <motion.svg
        viewBox="-40 -24 80 48"
        className="absolute left-1/2 top-[42%]"
        style={{ width: 84, marginLeft: -42, transform: "rotate(180deg)" }}
        initial={false}
        animate={untied ? { scale: 0.2, opacity: 0, rotate: 200 } : { scale: 1, opacity: 1, rotate: 180 }}
        transition={{ duration: reduced ? 0.05 : 0.55, ease: [0.4, 0, 0.6, 1] }}
      >
        <path d="M0 0 C-22 -22 -40 -6 -30 8 C-22 16 -8 6 0 0Z M0 0 C22 -22 40 -6 30 8 C22 16 8 6 0 0Z" fill={ribbon.hex} stroke={PALETTE.ink} strokeWidth={1.2} />
        <path d="M-4 2 L-14 22 L-8 19 L-6 24 L2 4Z M4 2 L14 22 L8 19 L6 24 L-2 4Z" fill={ribbon.shade} stroke={PALETTE.ink} strokeWidth={1} />
        <rect x={-6} y={-6} width={12} height={12} rx={4} fill={ribbon.shade} stroke={PALETTE.ink} strokeWidth={1.2} />
      </motion.svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A note on a string                                                  */
/* ------------------------------------------------------------------ */

function NoteTag({ el, onClose, reduced }: { el: BouquetElement; onClose: () => void; reduced: boolean }) {
  const item = libraryItem(el.type)!;
  /* Below the thing if it's in the top half, above it otherwise; kept inside the
     bouquet's width so it never pushes the page sideways. */
  const below = el.y < 46;
  const half = ((item.size * el.scale * ART_SCALE) / 2 / H) * 100;
  const left = Math.max(30, Math.min(70, el.x));

  return (
    <motion.div
      className="absolute z-20"
      style={{
        left: `${left}%`,
        width: "min(250px, 70%)",
        transform: "translateX(-50%)",
        ...(below ? { top: `${el.y + half * 0.7}%` } : { bottom: `${100 - el.y + half * 0.7}%` }),
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      role="dialog"
      aria-label={`A note on the ${item.label.toLowerCase()}`}
    >
      {/* the string */}
      <span
        aria-hidden
        className="absolute left-1/2"
        style={{ width: 1, height: 18, background: "#9C8467", [below ? "top" : "bottom"]: -16, marginLeft: `${(el.x - left) * 2.2}px` }}
      />
      <Fold open from={below ? "top" : "bottom"} duration={reduced ? 0.1 : 0.55}>
        <div
          className="relative"
          style={{
            padding: "14px 16px 14px",
            background: `linear-gradient(170deg, #FFFBF3, ${PALETTE.ivory})`,
            borderRadius: 3,
            boxShadow: "0 14px 30px -12px rgba(40,28,18,.45), 0 1px 0 rgba(255,255,255,.6) inset",
            border: "1px solid rgba(59,46,38,.12)",
            transform: "rotate(-1.2deg)",
          }}
        >
          <span aria-hidden className="absolute left-3 top-3 h-2 w-2 rounded-full" style={{ background: PALETTE.table, boxShadow: "inset 0 0 0 1px rgba(59,46,38,.3)" }} />
          <p className="m-0 pl-4" style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: ".22em", textTransform: "uppercase", color: PALETTE.sage }}>
            {item.label}
          </p>
          <p className="m-0 mt-1.5 pr-6" style={{ fontFamily: HAND, fontSize: 21, lineHeight: 1.2, color: PALETTE.ink, overflowWrap: "anywhere" }}>
            {el.note}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close this note"
            className="absolute right-0 top-0 flex cursor-pointer items-center justify-center border-0 bg-transparent"
            style={{ width: 40, height: 40, color: "#8B7766", fontSize: 16 }}
          >
            ×
          </button>
        </div>
      </Fold>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Exploring, the last card, and what they can do with it              */
/* ------------------------------------------------------------------ */

function Explore({
  embedded,
  reduced,
  hasThings,
  notes,
  found,
  finalMessage,
  cardOpen,
  onOpenCard,
  onReplay,
  svgRef,
  name,
}: {
  embedded: boolean;
  reduced: boolean;
  hasThings: boolean;
  notes: number;
  found: number;
  finalMessage: string;
  cardOpen: boolean;
  onOpenCard: () => void;
  onReplay: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  name: string;
}) {
  const [status, setStatus] = useState<string | null>(null);

  const save = async () => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      const fileBase = `kindloop-bouquet${name ? `-for-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : ""}`;
      await saveBouquetImage(svg, fileBase);
      setStatus("Saved to your downloads.");
    } catch {
      setStatus("Couldn’t save the picture — try again.");
    }
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "A little bouquet, made of little things", url });
        return;
      }
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      setStatus(url);
    }
  };

  return (
    <motion.div
      className="relative mt-4 flex w-full max-w-[460px] flex-col items-center px-5 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0.1 : 0.5, delay: reduced || embedded ? 0 : 0.3 }}
    >
      {hasThings ? (
        <>
          <p className="m-0" style={{ fontFamily: SERIF, fontSize: "clamp(19px, 5vw, 24px)", lineHeight: 1.25 }}>
            Tap any little thing to see what it says.
          </p>
          {notes > 0 && (
            <p className="m-0 mt-1.5" aria-live="polite" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".2em", color: PALETTE.brown }}>
              {found} OF {notes} LITTLE NOTES FOUND
            </p>
          )}
        </>
      ) : (
        <p className="m-0" style={{ fontSize: 14.5, color: "#6E5B4C" }}>
          {embedded ? "Add little things and they’ll appear here." : "This bouquet is still being gathered."}
        </p>
      )}

      {finalMessage && !cardOpen && (
        <button
          type="button"
          onClick={onOpenCard}
          className="mt-5 cursor-pointer rounded-full px-6"
          style={{ minHeight: 48, background: PALETTE.burgundy, color: PALETTE.ivory, border: "none", fontFamily: SERIF, fontSize: 16, fontStyle: "italic" }}
        >
          There’s one more thing…
        </button>
      )}

      {finalMessage && cardOpen && (
        <div className="mt-6 w-full" style={{ perspective: 1200 }}>
          <Fold open from="top" duration={reduced ? 0.1 : 0.8}>
            <div
              className="relative text-left"
              style={{
                padding: "26px 24px 24px",
                background: `linear-gradient(172deg, #FFFCF5, ${PALETTE.ivory})`,
                boxShadow: "0 22px 44px -20px rgba(40,28,18,.5)",
                border: "1px solid rgba(59,46,38,.1)",
                transform: "rotate(.6deg)",
              }}
            >
              {/* pressed sprig in the corner */}
              <svg aria-hidden viewBox="0 0 40 60" className="absolute right-3 top-3" style={{ width: 26, opacity: 0.7 }}>
                <path d="M20 58 C20 40 18 22 22 4" stroke={PALETTE.sage} strokeWidth={1.4} fill="none" />
                {[10, 22, 34].map((y, i) => (
                  <ellipse key={y} cx={i % 2 ? 26 : 15} cy={y} rx={6} ry={3.2} fill={PALETTE.olive} transform={`rotate(${i % 2 ? 30 : -30} ${i % 2 ? 26 : 15} ${y})`} />
                ))}
              </svg>
              <p className="m-0" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".24em", color: PALETTE.sage }}>
                ONE MORE THING
              </p>
              <p className="m-0 mt-3 whitespace-pre-line" style={{ fontFamily: HAND, fontSize: "clamp(22px, 5.6vw, 26px)", lineHeight: 1.25, overflowWrap: "anywhere" }}>
                {finalMessage}
              </p>
            </div>
          </Fold>
        </div>
      )}

      {(cardOpen || !finalMessage) && (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Action onClick={onReplay}>Wrap it up again ↺</Action>
          {hasThings && <Action onClick={save}>Save the bouquet</Action>}
          {!embedded && <Action onClick={share}>Share this bouquet</Action>}
        </div>
      )}
      {status && (
        <p role="status" className="m-0 mt-3 text-[13px]" style={{ color: "#6E5B4C", overflowWrap: "anywhere" }}>
          {status}
        </p>
      )}
    </motion.div>
  );
}

function Action({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full px-5"
      style={{ minHeight: 44, background: "rgba(255,251,243,.7)", border: "1px solid rgba(59,46,38,.22)", color: PALETTE.ink, fontSize: 14 }}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Saving the bouquet as a picture                                     */
/* ------------------------------------------------------------------ */

/**
 * The bouquet is one SVG, so the picture is that SVG drawn onto a canvas — no
 * screenshot, no interface. Web fonts don't travel into an SVG image, so the
 * handwriting falls back to a cursive the device has. If a browser refuses to
 * rasterise it, the SVG itself is saved instead: still the bouquet, just as a
 * vector file.
 */
async function saveBouquetImage(svg: SVGSVGElement, fileBase: string) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('[data-export="skip"]').forEach((n) => n.remove());
  const scale = 3;
  clone.setAttribute("width", String(W * scale));
  clone.setAttribute("height", String(H * scale));
  const markup = new XMLSerializer().serializeToString(clone).replace(/var\(--[a-z0-9-]+\),\s*/gi, "");
  const svgBlob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const download = (blob: Blob, ext: string) => {
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `${fileBase}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
  };

  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const pad = 40 * scale;
    canvas.width = W * scale + pad * 2;
    canvas.height = H * scale + pad * 2;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = PALETTE.table;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, pad, pad, W * scale, H * scale);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    if (!blob) throw new Error("no blob");
    download(blob, "jpg");
  } catch {
    download(svgBlob, "svg");
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}
