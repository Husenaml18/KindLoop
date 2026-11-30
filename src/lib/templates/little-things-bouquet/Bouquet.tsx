"use client";

import { motion } from "framer-motion";
import { useId, type KeyboardEvent, type Ref } from "react";
import { BIND, H, W, clampPosition, paintOrder, stemPath } from "./arrange";
import { Greenery, LEAF, LEAF_DEEP, ObjectArt } from "./art";
import { colourFor, libraryItem, type ObjectId } from "./library";
import type { BouquetElement, LittleThingsBouquetContent } from "./schema";
import { PALETTE, RIBBON_COLOURS, WRAPS, tileUrl, type RibbonStyleId } from "./theme";

/**
 * The bouquet itself — one SVG, so depth is exact and it can be saved as an image.
 *
 * Painted back to front the way it would be built on the counter: the back
 * sheet of wrapping, greenery, stems, the things themselves (behind → in front),
 * then the front flaps of paper, the ribbon and the tag. Every object is a real
 * button. In the editor the same bouquet takes taps to select and to place.
 */

export type BouquetMode = "view" | "edit";

/* The paper. Back sheet rises behind the flowers; two front flaps cross low in
   the middle so the arrangement shows, higher at the sides so it is held. */
const BACK_SHEET =
  "M 40 270 C 10 190 44 118 104 124 C 126 70 184 74 200 98 C 216 74 274 70 296 124 C 356 118 390 190 360 270 L 228 506 L 172 506 Z";
const FRONT_LEFT = "M 30 296 C 100 312 180 336 236 354 L 214 510 L 174 510 C 146 430 90 356 30 296 Z";
const FRONT_RIGHT = "M 370 296 C 300 312 220 336 164 354 L 186 510 L 226 510 C 254 430 310 356 370 296 Z";
/** Drawings are 100-unit boxes; this is how large "size 100" is on the canvas. */
export const ART_SCALE = 1.5;

export function Bouquet({
  content,
  mode = "view",
  revealed = true,
  reduced = false,
  selectedId = null,
  onSelect,
  onPlace,
  svgRef,
  showTag = true,
  placing = false,
}: {
  content: LittleThingsBouquetContent;
  mode?: BouquetMode;
  revealed?: boolean;
  reduced?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onPlace?: (x: number, y: number) => void;
  svgRef?: Ref<SVGSVGElement>;
  showTag?: boolean;
  /** Editor's arrange step: every tap moves the selected thing, even one that
      lands on top of another thing, so a full bouquet is still easy to arrange. */
  placing?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wrap = WRAPS[content.wrappingStyle] ?? WRAPS["vintage-cream"];
  const ordered = paintOrder(content.elements.filter((e) => libraryItem(e.type)));
  const tag = content.tagText.trim() || (content.recipientName.trim() ? `For ${content.recipientName.trim()}` : "");

  const place = (e: React.PointerEvent<SVGRectElement>) => {
    if (mode !== "edit" || !onPlace) return;
    const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const p = clampPosition(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    onPlace(p.x, p.y);
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block h-auto w-full select-none"
      style={{ overflow: "visible", touchAction: "manipulation" }}
      role="group"
      aria-label="The bouquet"
    >
      <defs>
        <pattern id={`p${uid}`} patternUnits="userSpaceOnUse" width={wrap.tileSize} height={wrap.tileSize}>
          <image href={tileUrl(wrap)} width={wrap.tileSize} height={wrap.tileSize} />
        </pattern>
        <linearGradient id={`shade${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".16" />
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
        </linearGradient>
      </defs>

      {/* taps on empty space place the selected thing (editor only) */}
      <rect x={0} y={0} width={W} height={H} fill="transparent" onPointerDown={place} data-export="skip" />

      <ellipse cx={200} cy={512} rx={92} ry={8} fill="rgba(60,40,24,.18)" pointerEvents="none" />

      {/* back sheet */}
      <path d={BACK_SHEET} fill={wrap.back} stroke={wrap.edge} strokeWidth={1.6} pointerEvents="none" />
      <path d={BACK_SHEET} fill={`url(#p${uid})`} opacity={0.75} pointerEvents="none" />

      <g pointerEvents="none">
        <Greenery />
      </g>

      {/* stems and picks */}
      <g pointerEvents="none">
        {ordered.map((el) => {
          const item = libraryItem(el.type)!;
          if (item.mount === "sit") return null;
          const drop = (item.size * el.scale * ART_SCALE) / (item.mount === "stem" ? 2.6 : 3);
          return (
            <motion.path
              key={`s-${el.id}`}
              d={stemPath(el.x, el.y, drop)}
              fill="none"
              stroke={item.mount === "stem" ? LEAF_DEEP : "#A98764"}
              strokeWidth={item.mount === "stem" ? 3 : 1.8}
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: revealed ? 1 : 0 }}
              transition={{ duration: reduced ? 0.1 : 0.5 }}
            />
          );
        })}
        {/* a leaf or two on the flower stems, so they aren't bare wire */}
        {ordered
          .filter((el) => libraryItem(el.type)!.mount === "stem")
          .slice(0, 6)
          .map((el, i) => {
            const x = (el.x / 100) * W;
            const y = (el.y / 100) * H;
            const mx = x + (BIND.x - x) * 0.45;
            const my = y + (BIND.y - y) * 0.42;
            const side = x < BIND.x ? -1 : 1;
            return (
              <motion.path
                key={`l-${el.id}`}
                d={`M ${mx} ${my} c ${side * 10} -6 ${side * 20} -4 ${side * 24} 6 c ${side * -10} 6 ${side * -20} 4 ${side * -24} -6 Z`}
                fill={i % 2 ? LEAF : "#91A383"}
                stroke={LEAF_DEEP}
                strokeWidth={1.2}
                initial={false}
                animate={{ opacity: revealed ? 1 : 0 }}
              />
            );
          })}
      </g>

      {/* the little things */}
      <g pointerEvents={placing ? "none" : undefined}>
      {ordered.map((el, i) => (
        <Thing
          key={el.id}
          el={el}
          index={i}
          mode={mode}
          revealed={revealed}
          reduced={reduced}
          selected={selectedId === el.id}
          onSelect={onSelect}
        />
      ))}
      </g>

      {/* front flaps */}
      <g pointerEvents="none">
        <path d={FRONT_RIGHT} fill={wrap.paper} stroke={wrap.edge} strokeWidth={1.6} />
        <path d={FRONT_RIGHT} fill={`url(#p${uid})`} />
        <path d={FRONT_RIGHT} fill={`url(#shade${uid})`} />
        <path d={FRONT_LEFT} fill={wrap.paper} stroke={wrap.edge} strokeWidth={1.6} />
        <path d={FRONT_LEFT} fill={`url(#p${uid})`} />
        <path d={FRONT_LEFT} fill={`url(#shade${uid})`} opacity={0.8} />
        <path d="M 30 296 C 100 312 180 336 236 354" stroke={wrap.lining} strokeWidth={3} fill="none" opacity={0.7} />
        <path d="M 370 296 C 300 312 220 336 164 354" stroke={wrap.lining} strokeWidth={2} fill="none" opacity={0.45} />
        <path d="M 112 330 C 146 380 170 440 182 506" stroke={wrap.edge} strokeWidth={1} fill="none" opacity={0.45} />
        <path d="M 296 326 C 258 380 234 440 222 506" stroke={wrap.edge} strokeWidth={1} fill="none" opacity={0.4} />
      </g>

      <g pointerEvents="none">
        <Ribbon styleId={content.ribbonStyle} colour={content.ribbonColour} />
        {showTag && tag && <Tag text={tag} />}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */

function Thing({
  el,
  index,
  mode,
  revealed,
  reduced,
  selected,
  onSelect,
}: {
  el: BouquetElement;
  index: number;
  mode: BouquetMode;
  revealed: boolean;
  reduced: boolean;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  const item = libraryItem(el.type)!;
  const x = (el.x / 100) * W;
  const y = (el.y / 100) * H;
  const k = (item.size * el.scale * ART_SCALE) / 100;
  /* Big enough to hit with a thumb even when the drawing is small. */
  const hit = Math.max(27, (item.size * el.scale * ART_SCALE) / 2);
  const label = `${item.label}${el.note.trim() ? " — has a note" : ""}`;

  const activate = () => onSelect?.(el.id);
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate();
    }
  };

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <motion.g
        initial={false}
        animate={
          revealed
            ? { opacity: 1, scale: selected && mode === "view" ? 1.08 : 1, y: 0 }
            : { opacity: 0, scale: reduced ? 1 : 0.86, y: reduced ? 0 : 14 }
        }
        transition={{
          duration: reduced ? 0.12 : selected ? 0.25 : 0.55,
          delay: revealed && !reduced && !selected ? 0.05 * index : 0,
          ease: [0.2, 0.7, 0.2, 1],
        }}
        role="button"
        tabIndex={revealed ? 0 : -1}
        aria-label={label}
        aria-pressed={selected}
        onClick={activate}
        onKeyDown={onKey}
        style={{ cursor: "pointer", outline: "none" }}
      >
        {selected && (
          <g data-export="skip">
            <circle r={hit + 6} fill={PALETTE.ivory} opacity={0.55} />
            {mode === "edit" && (
              <circle r={hit + 6} fill="none" stroke={PALETTE.burgundy} strokeWidth={2} strokeDasharray="5 4" />
            )}
          </g>
        )}
        <circle r={hit} fill="transparent" />
        <g transform={`rotate(${el.rotation}) scale(${k.toFixed(3)})`}>
          <ObjectArt type={el.type as ObjectId} colour={colourFor(item, el.colour)} initials={el.initials} />
        </g>
      </motion.g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Ribbon and tag                                                      */
/* ------------------------------------------------------------------ */

export function Ribbon({ styleId, colour }: { styleId: RibbonStyleId; colour: string }) {
  const c = RIBBON_COLOURS[colour as keyof typeof RIBBON_COLOURS] ?? RIBBON_COLOURS.burgundy;
  const y = BIND.y;
  const ink = PALETTE.ink;
  /* Band across the cone at the binding: the cone is ~158 wide here. */
  const band = (h: number) => `M 140 ${y - h / 2} C 172 ${y - h / 2 + 6} 228 ${y - h / 2 + 6} 260 ${y - h / 2} L 260 ${y + h / 2} C 228 ${y + h / 2 + 6} 172 ${y + h / 2 + 6} 140 ${y + h / 2} Z`;

  if (styleId === "twine") {
    return (
      <g>
        <path d={`M 140 ${y - 3} C 172 ${y + 3} 228 ${y + 3} 260 ${y - 3}`} stroke={c.hex} strokeWidth={4} fill="none" />
        <path d={`M 140 ${y + 3} C 172 ${y + 9} 228 ${y + 9} 260 ${y + 3}`} stroke={c.hex} strokeWidth={4} fill="none" />
        <path d={`M 140 ${y - 3} C 172 ${y + 3} 228 ${y + 3} 260 ${y - 3}`} stroke={c.shade} strokeWidth={4} strokeDasharray="2 4" fill="none" />
        <path d={`M 140 ${y + 3} C 172 ${y + 9} 228 ${y + 9} 260 ${y + 3}`} stroke={c.shade} strokeWidth={4} strokeDasharray="2 4" fill="none" />
        <path d={`M 200 ${y + 4} C 178 ${y - 22} 158 ${y - 6} 176 ${y + 6} M 200 ${y + 4} C 222 ${y - 22} 242 ${y - 6} 224 ${y + 6}`} stroke={c.hex} strokeWidth={3.4} fill="none" strokeLinecap="round" />
        <path d={`M 198 ${y + 8} C 192 ${y + 40} 196 ${y + 60} 186 ${y + 82} M 202 ${y + 8} C 210 ${y + 36} 206 ${y + 58} 214 ${y + 76}`} stroke={c.hex} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <circle cx={200} cy={y + 5} r={5} fill={c.shade} />
      </g>
    );
  }

  const thin = styleId === "thin-vintage";
  const full = styleId === "fabric-bow";
  const h = thin ? 7 : full ? 18 : 15;
  const loopW = thin ? 30 : full ? 52 : 46;
  const loopH = thin ? 18 : full ? 34 : 28;

  return (
    <g>
      <path d={band(h)} fill={c.hex} stroke={c.shade} strokeWidth={1} />
      {!thin && <path d={`M 144 ${y - h / 2 + 3} C 172 ${y - h / 2 + 8} 228 ${y - h / 2 + 8} 256 ${y - h / 2 + 3}`} stroke={c.shine} strokeWidth={2} fill="none" opacity={0.6} />}

      {/* tails */}
      <path
        d={
          thin
            ? `M 196 ${y + 2} C 186 ${y + 40} 196 ${y + 70} 178 ${y + 104} L 184 ${y + 106} C 202 ${y + 72} 192 ${y + 40} 202 ${y + 4} Z`
            : `M 194 ${y + 4} L 170 ${y + 76} L 180 ${y + 70} L 184 ${y + 84} L 204 ${y + 8} Z`
        }
        fill={c.shade}
        stroke={ink}
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <path
        d={
          thin
            ? `M 204 ${y + 2} C 216 ${y + 36} 206 ${y + 64} 222 ${y + 96} L 216 ${y + 98} C 200 ${y + 66} 210 ${y + 38} 198 ${y + 4} Z`
            : `M 206 ${y + 4} L 226 ${y + 72} L 216 ${y + 66} L 212 ${y + 82} L 196 ${y + 8} Z`
        }
        fill={c.hex}
        stroke={ink}
        strokeWidth={1}
        strokeLinejoin="round"
      />

      {/* loops */}
      <path
        d={`M 200 ${y} C ${200 - loopW * 0.7} ${y - loopH} ${200 - loopW * 1.15} ${y - loopH * 0.2} ${200 - loopW * 0.9} ${y + loopH * 0.35} C ${200 - loopW * 0.6} ${y + loopH * 0.55} ${200 - loopW * 0.25} ${y + 4} 200 ${y} Z`}
        fill={c.hex}
        stroke={ink}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path
        d={`M 200 ${y} C ${200 + loopW * 0.7} ${y - loopH} ${200 + loopW * 1.15} ${y - loopH * 0.2} ${200 + loopW * 0.9} ${y + loopH * 0.35} C ${200 + loopW * 0.6} ${y + loopH * 0.55} ${200 + loopW * 0.25} ${y + 4} 200 ${y} Z`}
        fill={c.hex}
        stroke={ink}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      {/* inner shading of the loops */}
      <path d={`M 200 ${y} C ${200 - loopW * 0.45} ${y - loopH * 0.45} ${200 - loopW * 0.75} ${y - 2} ${200 - loopW * 0.6} ${y + loopH * 0.2}`} stroke={c.shade} strokeWidth={full ? 4 : 3} fill="none" opacity={0.8} />
      <path d={`M 200 ${y} C ${200 + loopW * 0.45} ${y - loopH * 0.45} ${200 + loopW * 0.75} ${y - 2} ${200 + loopW * 0.6} ${y + loopH * 0.2}`} stroke={c.shade} strokeWidth={full ? 4 : 3} fill="none" opacity={0.8} />
      {!thin && (
        <path d={`M ${200 - loopW * 0.62} ${y - loopH * 0.55} C ${200 - loopW * 0.4} ${y - loopH * 0.75} ${200 - loopW * 0.2} ${y - loopH * 0.4} ${200 - 10} ${y - 4}`} stroke={c.shine} strokeWidth={2} fill="none" opacity={0.7} strokeLinecap="round" />
      )}
      {full && (
        <path d={`M ${200 + loopW * 0.3} ${y - loopH * 0.5} l 6 8 M ${200 - loopW * 0.35} ${y + loopH * 0.15} l 7 -4`} stroke={c.shade} strokeWidth={1.6} strokeLinecap="round" />
      )}
      {/* knot */}
      <rect x={200 - (thin ? 5 : 9)} y={y - (thin ? 6 : 10)} width={thin ? 10 : 18} height={thin ? 12 : 20} rx={thin ? 3 : 6} fill={c.shade} stroke={ink} strokeWidth={1.2} />
    </g>
  );
}

function Tag({ text }: { text: string }) {
  const y = BIND.y;
  const size = text.length > 20 ? 12.5 : text.length > 14 ? 14.5 : text.length > 9 ? 16.5 : 18;
  /* The tag grows with its words (Caveat runs ~0.45em a character). */
  const w = Math.max(70, Math.min(150, text.length * size * 0.45 + 30));
  return (
    <g>
      {/* hangs inside the canvas — never past its edge */}
      <path d={`M 204 ${y + 6} C 210 ${y + 24} 214 ${y + 36} 216 ${y + 48}`} stroke="#B9A385" strokeWidth={1.3} fill="none" />
      <g transform={`translate(220 ${y + 50}) rotate(7)`}>
        <path d={`M -8 10 L 8 -10 L ${w} -10 L ${w} 30 L 8 30 Z`} fill="#D6BA92" stroke={PALETTE.ink} strokeWidth={1.2} strokeLinejoin="round" />
        <circle cx={4} cy={10} r={3} fill={PALETTE.ivory} stroke={PALETTE.ink} strokeWidth={1} />
        <text
          x={(w + 10) / 2}
          y={10}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--hw-messy), 'Caveat', 'Segoe Print', cursive"
          fontSize={size}
          fill={PALETTE.ink}
        >
          {text}
        </text>
      </g>
    </g>
  );
}
