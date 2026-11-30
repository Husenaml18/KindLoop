import type { ReactElement } from "react";
import type { ObjectId } from "./library";
import { COLOURS, PALETTE, type ColourId } from "./theme";

/**
 * The drawings — one for every object in the library.
 *
 * Original, hand-written SVG in a single style: a warm ink outline, flat fills
 * with one shade and one highlight, the way a botanical print is coloured. Each
 * is drawn in a 100-unit box centred on 0,0 and scaled by the bouquet. No emoji,
 * no stock artwork, nothing that would look different on another device.
 *
 * Plain SVG with no hooks, so the bouquet can be serialised straight onto a
 * canvas for the download.
 */

const INK = PALETTE.ink;
const s = { stroke: INK, strokeWidth: 2.3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const thin = { ...s, strokeWidth: 1.5 } as const;

type Col = { hex: string; deep: string; light: string };
type ArtProps = { c: Col; initials: string };

const LEAF = "#7F9170";
const LEAF_DEEP = "#5E6E52";

function ring(n: number, f: (i: number, deg: number) => ReactElement) {
  return Array.from({ length: n }, (_, i) => f(i, (360 / n) * i));
}

/** A ruffled outline — fixed maths, so identical everywhere. */
function ruffle(r1: number, r2: number, points: number) {
  let d = "";
  for (let i = 0; i <= points * 2; i++) {
    const a = (Math.PI * i) / points;
    const r = i % 2 ? r1 : r2;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)} `;
  }
  return d + "Z";
}

function Blossom({ x, y, r, c }: { x: number; y: number; r: number; c: Col }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 22})`}>
      {ring(5, (i, deg) => (
        <path key={i} d="M0 0 C-10 -6 -10 -19 -3 -22 L0 -18 L3 -22 C10 -19 10 -6 0 0Z" fill={c.hex} transform={`rotate(${deg})`} {...thin} />
      ))}
      <circle r={4} fill={c.deep} />
      {ring(5, (i, deg) => (
        <circle key={i} cx={0} cy={-7} r={1.2} fill={PALETTE.butter} transform={`rotate(${deg + 36})`} />
      ))}
    </g>
  );
}

const ART: Record<ObjectId, (p: ArtProps) => ReactElement> = {
  /* ------------------------------ flowers ------------------------------ */
  tulip: ({ c }) => (
    <g>
      <path d="M-20 -4 C-27 -28 -15 -40 -6 -38 C-4 -22 -6 -8 -4 18 C-14 16 -20 8 -20 -4Z" fill={c.deep} {...s} />
      <path d="M20 -4 C27 -28 15 -40 6 -38 C4 -22 6 -8 4 18 C14 16 20 8 20 -4Z" fill={c.deep} {...s} />
      <path d="M0 -42 C16 -34 21 -10 14 12 C10 22 -10 22 -14 12 C-21 -10 -16 -34 0 -42Z" fill={c.hex} {...s} />
      <path d="M-6 -30 C-9 -16 -8 -2 -4 10" stroke={c.light} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />
    </g>
  ),
  rose: ({ c }) => (
    <g>
      <path d="M-31 4 C-35 -20 -14 -35 0 -32 C16 -35 35 -20 31 4 C29 22 14 31 0 31 C-14 31 -29 22 -31 4Z" fill={c.deep} {...s} />
      <path d="M-23 0 C-23 -16 -10 -25 2 -23 C16 -23 25 -10 21 4 C17 16 6 21 -4 19 C-14 17 -23 10 -23 0Z" fill={c.hex} {...s} />
      <path d="M-11 -2 C-11 -13 4 -15 9 -6 C13 2 4 9 -2 7 C-7 5 -7 -2 -2 -4 C2 -5 4 -2 2 0" fill="none" {...s} stroke={c.deep} />
      <path d="M-25 9 C-15 21 10 23 23 11" fill="none" stroke={c.deep} strokeWidth={2} strokeLinecap="round" />
      <path d="M-16 -16 C-10 -20 -4 -21 2 -20" fill="none" stroke={c.light} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  sunflower: () => (
    <g>
      {ring(16, (i, deg) => (
        <ellipse key={`b${i}`} cx={0} cy={-27} rx={7} ry={15} fill="#C99A36" transform={`rotate(${deg + 11})`} {...thin} />
      ))}
      {ring(16, (i, deg) => (
        <ellipse key={i} cx={0} cy={-27} rx={7} ry={16} fill="#E4BD5C" transform={`rotate(${deg})`} {...thin} />
      ))}
      <circle r={18} fill="#6B4A30" {...s} />
      {ring(12, (i, deg) => (
        <circle key={`d${i}`} cx={0} cy={i % 2 ? -11 : -6} r={1.6} fill="#3E2A1B" transform={`rotate(${deg})`} />
      ))}
      <circle r={4} fill="#4D3320" />
    </g>
  ),
  daisy: ({ c }) => (
    <g>
      {ring(14, (i, deg) => (
        <ellipse key={i} cx={0} cy={-21} rx={6} ry={15} fill={c.hex} transform={`rotate(${deg})`} {...thin} />
      ))}
      <circle r={10} fill="#E2B84F" {...s} />
      <circle cx={-3} cy={-3} r={3} fill="#F2D88A" />
    </g>
  ),
  lily: ({ c }) => (
    <g>
      {ring(6, (i, deg) => (
        <g key={i} transform={`rotate(${deg + 30})`}>
          <path d="M0 0 C9 -10 9 -31 0 -45 C-9 -31 -9 -10 0 0Z" fill={i % 2 ? c.hex : c.light} {...thin} />
          <path d="M0 -6 L0 -34" stroke={c.deep} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ))}
      {ring(5, (i, deg) => (
        <g key={`s${i}`} transform={`rotate(${deg})`}>
          <path d="M0 0 L0 -20" stroke={LEAF_DEEP} strokeWidth={1.3} />
          <ellipse cx={0} cy={-21} rx={2.2} ry={3.4} fill="#8A4A2A" />
        </g>
      ))}
    </g>
  ),
  lavender: ({ c }) => (
    <g>
      <path d="M0 44 L0 -44" stroke={LEAF_DEEP} strokeWidth={2.4} strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx={i % 2 ? 5 : -5} cy={-42 + i * 6.5} rx={5.4 - i * 0.12} ry={4.2} fill={i % 3 ? c.hex : c.deep} {...thin} />
      ))}
    </g>
  ),
  "babys-breath": () => (
    <g>
      <path d="M0 44 L0 6 M0 18 L-18 -8 M0 12 L16 -14 M0 6 L-4 -26 M-18 -8 L-26 -20 M16 -14 L26 -24 M-4 -26 L6 -36" stroke={LEAF_DEEP} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      {[
        [-26, -20], [-21, -25], [-30, -14], [-18, -8], [-12, -14], [26, -24], [21, -29], [31, -18], [16, -14], [11, -20],
        [6, -36], [0, -40], [11, -41], [-4, -26], [-9, -32], [3, -30],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 3.4 : 4.2} fill="#FBF8F2" stroke="#B9AD9B" strokeWidth={1} />
      ))}
    </g>
  ),
  "cherry-blossom": ({ c }) => (
    <g>
      <path d="M-34 30 C-16 14 0 4 22 -18 M0 4 L10 18" stroke="#6E5442" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Blossom x={-8} y={-6} r={24} c={c} />
      <Blossom x={20} y={-22} r={15} c={c} />
      <circle cx={12} cy={20} r={4} fill={c.light} {...thin} />
      <circle cx={-26} cy={22} r={3.4} fill={c.light} {...thin} />
    </g>
  ),
  carnation: ({ c }) => (
    <g>
      <path d="M-8 22 C-8 30 8 30 8 22 L10 34 L-10 34Z" fill={LEAF} {...thin} />
      <path d={ruffle(28, 33, 18)} fill={c.deep} {...thin} />
      <path d={ruffle(22, 27, 15)} fill={c.hex} {...thin} />
      <path d={ruffle(12, 16, 10)} fill={c.light} {...thin} />
    </g>
  ),
  wildflower: ({ c }) => (
    <g>
      <path d="M0 40 L0 8 M0 20 C-10 12 -18 6 -24 -4 M0 16 C10 8 18 2 24 -10" stroke={LEAF_DEEP} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {ring(10, (i, deg) => (
        <path key={i} d="M0 0 L-4 -18 L-1.5 -15 L0 -20 L1.5 -15 L4 -18Z" fill={c.hex} transform={`translate(0 -6) rotate(${deg})`} {...thin} />
      ))}
      <circle cy={-6} r={5} fill={c.deep} {...thin} />
      <circle cx={-24} cy={-6} r={5} fill={c.light} {...thin} />
      <circle cx={24} cy={-12} r={4} fill={c.light} {...thin} />
    </g>
  ),

  /* -------------------------- little companions -------------------------- */
  teddy: () => (
    <g>
      <ellipse cx={0} cy={20} rx={24} ry={22} fill="#A97C57" {...s} />
      <ellipse cx={0} cy={24} rx={13} ry={13} fill="#D7B28A" />
      <ellipse cx={-24} cy={14} rx={8} ry={12} fill="#A97C57" transform="rotate(25 -24 14)" {...s} />
      <ellipse cx={24} cy={14} rx={8} ry={12} fill="#A97C57" transform="rotate(-25 24 14)" {...s} />
      <ellipse cx={-14} cy={40} rx={10} ry={7} fill="#A97C57" {...s} />
      <ellipse cx={14} cy={40} rx={10} ry={7} fill="#A97C57" {...s} />
      <circle cx={-16} cy={-28} r={8} fill="#A97C57" {...s} />
      <circle cx={16} cy={-28} r={8} fill="#A97C57" {...s} />
      <circle cx={-16} cy={-28} r={3.6} fill="#D7B28A" />
      <circle cx={16} cy={-28} r={3.6} fill="#D7B28A" />
      <circle cx={0} cy={-12} r={20} fill="#B4875F" {...s} />
      <ellipse cx={0} cy={-5} rx={9} ry={7} fill="#E3C49E" {...thin} />
      <ellipse cx={0} cy={-8} rx={3.2} ry={2.2} fill={INK} />
      <path d="M0 -6 L0 -2 M-3 -1 Q0 1 3 -1" stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <circle cx={-7} cy={-15} r={2.2} fill={INK} />
      <circle cx={7} cy={-15} r={2.2} fill={INK} />
      <path d="M-9 6 L-1 2 L-1 8Z M9 6 L1 2 L1 8Z" fill={PALETTE.burgundy} {...thin} />
    </g>
  ),
  bunny: () => (
    <g>
      <ellipse cx={-8} cy={-30} rx={5.5} ry={16} fill="#CDBFAF" transform="rotate(-10 -8 -30)" {...s} />
      <ellipse cx={8} cy={-30} rx={5.5} ry={16} fill="#CDBFAF" transform="rotate(10 8 -30)" {...s} />
      <ellipse cx={-8} cy={-30} rx={2.4} ry={10} fill="#E7B9B4" transform="rotate(-10 -8 -30)" />
      <ellipse cx={8} cy={-30} rx={2.4} ry={10} fill="#E7B9B4" transform="rotate(10 8 -30)" />
      <ellipse cx={0} cy={22} rx={20} ry={20} fill="#CDBFAF" {...s} />
      <ellipse cx={-10} cy={40} rx={8} ry={5} fill="#E2D7CA" {...thin} />
      <ellipse cx={10} cy={40} rx={8} ry={5} fill="#E2D7CA" {...thin} />
      <circle cx={0} cy={-6} r={15} fill="#D9CCBD" {...s} />
      <circle cx={-6} cy={-8} r={2} fill={INK} />
      <circle cx={6} cy={-8} r={2} fill={INK} />
      <path d="M-2 -2 L2 -2 L0 1Z" fill="#C98C8C" />
      <path d="M-4 3 Q0 5 4 3" stroke={INK} strokeWidth={1.2} fill="none" />
      <path d="M-6 0 L-16 -2 M-6 2 L-16 4 M6 0 L16 -2 M6 2 L16 4" stroke="#8C7E70" strokeWidth={0.8} />
    </g>
  ),
  cat: () => (
    <g>
      <path d="M22 34 C40 34 42 14 30 10" stroke="#C98A55" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-20 38 C-24 18 -18 2 0 0 C18 2 24 18 20 38Z" fill="#D9995F" {...s} />
      <path d="M-14 14 L-8 16 M-16 22 L-9 23 M14 14 L8 16 M16 22 L9 23" stroke="#A86B3A" strokeWidth={2} strokeLinecap="round" />
      <path d="M-18 -10 L-16 -34 L-4 -22Z M18 -10 L16 -34 L4 -22Z" fill="#D9995F" {...s} />
      <circle cx={0} cy={-12} r={17} fill="#DFA46B" {...s} />
      <path d="M-15 -31 L-12 -24 M15 -31 L12 -24" stroke="#E7B9B4" strokeWidth={2.5} strokeLinecap="round" />
      <ellipse cx={-6} cy={-14} rx={3} ry={2.4} fill="#7C8A4A" stroke={INK} strokeWidth={1} />
      <ellipse cx={6} cy={-14} rx={3} ry={2.4} fill="#7C8A4A" stroke={INK} strokeWidth={1} />
      <path d="M-1.5 -8 L1.5 -8 L0 -6Z" fill="#B76E6E" />
      <path d="M0 -6 Q-3 -3 -5 -4 M0 -6 Q3 -3 5 -4" stroke={INK} strokeWidth={1.1} fill="none" />
      <path d="M-6 -7 L-17 -9 M-6 -5 L-17 -3 M6 -7 L17 -9 M6 -5 L17 -3" stroke="#8C6A4C" strokeWidth={0.8} />
      <path d="M-9 30 Q-9 38 -4 38 M9 30 Q9 38 4 38" stroke={INK} strokeWidth={1.2} fill="none" />
    </g>
  ),
  duck: () => (
    <g>
      <path d="M-14 6 C-14 -4 0 -2 8 2 C18 -2 30 -2 30 8 C30 24 14 28 0 28 C-12 28 -22 20 -14 6Z" fill="#EFD27A" {...s} />
      <path d="M4 10 C10 6 20 8 22 14 C16 18 8 18 4 10Z" fill="#E2BC57" {...thin} />
      <circle cx={-10} cy={-10} r={13} fill="#F3DA88" {...s} />
      <path d="M-22 -10 C-32 -12 -34 -4 -24 -4Z" fill="#E09A4C" {...thin} />
      <circle cx={-12} cy={-13} r={2} fill={INK} />
      <ellipse cx={-6} cy={-7} rx={3} ry={1.8} fill="#EDB0A6" opacity={0.7} />
    </g>
  ),
  puppy: () => (
    <g>
      <ellipse cx={0} cy={26} rx={18} ry={16} fill="#E2C29C" {...s} />
      <ellipse cx={-22} cy={-6} rx={9} ry={17} fill="#8A6346" transform="rotate(18 -22 -6)" {...s} />
      <ellipse cx={22} cy={-6} rx={9} ry={17} fill="#8A6346" transform="rotate(-18 22 -6)" {...s} />
      <circle cx={0} cy={-10} r={20} fill="#E2C29C" {...s} />
      <ellipse cx={8} cy={-16} rx={8} ry={7} fill="#B98A62" opacity={0.85} />
      <ellipse cx={0} cy={-1} rx={10} ry={7.5} fill="#F3E3CD" {...thin} />
      <ellipse cx={0} cy={-4} rx={4} ry={2.8} fill={INK} />
      <path d="M0 -1 L0 3 M-4 3 Q0 6 4 3" stroke={INK} strokeWidth={1.3} fill="none" />
      <path d="M-2 5 Q0 11 3 5Z" fill="#D9827C" />
      <circle cx={-7} cy={-14} r={2.4} fill={INK} />
      <circle cx={7} cy={-14} r={2.4} fill={INK} />
      <path d="M-14 8 Q0 14 14 8" stroke={PALETTE.burgundy} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={13} r={3} fill={PALETTE.butter} {...thin} />
    </g>
  ),
  "plush-rabbit": () => (
    <g>
      <path d="M-10 -24 C-16 -40 -14 -50 -8 -50 C-2 -50 -2 -38 -4 -24Z" fill="#E9DCC8" {...s} />
      <path d="M10 -24 C16 -40 14 -50 8 -50 C2 -50 2 -38 4 -24Z" fill="#E9DCC8" {...s} />
      <path d="M-8 -44 L-6 -28 M8 -44 L6 -28" stroke="#B6A487" strokeWidth={1} strokeDasharray="2 2.5" />
      <rect x={-20} y={2} width={40} height={38} rx={16} fill="#E9DCC8" {...s} />
      <ellipse cx={-24} cy={14} rx={6} ry={11} fill="#E9DCC8" {...s} />
      <ellipse cx={24} cy={14} rx={6} ry={11} fill="#E9DCC8" {...s} />
      <path d="M-8 16 C-8 10 0 10 0 16 C0 10 8 10 8 16 C8 22 0 28 0 28 C0 28 -8 22 -8 16Z" fill={PALETTE.burgundy} {...thin} />
      <path d="M-10 14 C-10 6 0 4 0 12" stroke="#F7F1E8" strokeWidth={0.8} strokeDasharray="1.5 1.5" fill="none" />
      <circle cx={0} cy={-10} r={17} fill="#EFE4D3" {...s} />
      <path d="M0 -26 L0 6" stroke="#B6A487" strokeWidth={1} strokeDasharray="2 2.5" />
      <circle cx={-6} cy={-12} r={3} fill="#4A3B30" />
      <circle cx={6} cy={-12} r={3} fill="#4A3B30" />
      <circle cx={-6.6} cy={-12.6} r={0.6} fill="#F7F1E8" />
      <circle cx={5.4} cy={-12.6} r={0.6} fill="#F7F1E8" />
      <path d="M-3 -4 L3 -4 L0 -1Z" fill="#C98C8C" />
    </g>
  ),

  /* ---------------------------- little objects ---------------------------- */
  car: ({ c }) => (
    <g>
      <path d="M-40 12 C-40 0 -32 -5 -24 -7 C-18 -24 16 -24 22 -7 C32 -5 40 1 40 12 Z" fill={c.hex} {...s} />
      <path d="M-18 -8 C-14 -19 -2 -20 -2 -20 L-2 -8Z M2 -8 L2 -20 C10 -20 16 -14 18 -8Z" fill="#D9E5EA" {...thin} />
      <path d="M-40 10 L40 10" stroke={c.deep} strokeWidth={2.4} />
      <circle cx={-23} cy={13} r={10} fill="#3B2E26" {...s} />
      <circle cx={23} cy={13} r={10} fill="#3B2E26" {...s} />
      <circle cx={-23} cy={13} r={3.8} fill="#D7CDBE" />
      <circle cx={23} cy={13} r={3.8} fill="#D7CDBE" />
      <circle cx={34} cy={0} r={3.2} fill={PALETTE.butter} {...thin} />
      <path d="M-35 4 C-32 -1 -28 -3 -23 -4" stroke={c.light} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  coffee: () => (
    <g>
      <ellipse cx={0} cy={26} rx={30} ry={7} fill="#EDE3D2" {...s} />
      <path d="M20 -2 C34 -2 34 18 16 16" stroke={INK} strokeWidth={2.3} fill="#F5EEE2" />
      <path d="M-22 -10 L22 -10 L17 20 C15 27 -15 27 -17 20Z" fill="#F7F1E8" {...s} />
      <path d="M-20 2 L20 2 L18.6 10 L-18.6 10Z" fill="#A87B5A" />
      <ellipse cx={0} cy={-10} rx={22} ry={5.5} fill="#6B4A30" {...s} />
      <path d="M-8 -20 C-12 -26 -4 -30 -8 -38 M4 -20 C0 -26 8 -32 4 -40" stroke="#B9A993" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  book: ({ c }) => (
    <g>
      <path d="M20 -34 L27 -30 L33 28 L26 26Z" fill="#F3EBDD" {...s} />
      <path d="M22 -26 L28 24 M24 -30 L30 26" stroke="#CDBFA7" strokeWidth={0.9} />
      <path d="M-25 -30 L20 -34 L26 26 L-19 30Z" fill={c.hex} {...s} />
      <path d="M-20 -29 L-15 29" stroke={c.deep} strokeWidth={3} />
      <path d="M-6 -16 L12 -18 M-5 -10 L9 -11.5" stroke={c.light} strokeWidth={2.2} strokeLinecap="round" />
      <rect x={-6} y={-4} width={16} height={10} rx={1} fill={c.light} opacity={0.5} transform="rotate(-5 2 1)" />
      <path d="M6 28 L6 40 L9 36 L12 40 L11 27" fill={PALETTE.burgundy} {...thin} />
    </g>
  ),
  camera: () => (
    <g>
      <path d="M-14 -16 L-10 -25 L10 -25 L14 -16Z" fill="#CFC6B8" {...s} />
      <rect x={-32} y={-17} width={64} height={40} rx={6} fill="#CFC6B8" {...s} />
      <rect x={-32} y={-6} width={64} height={22} fill="#4A403A" />
      <rect x={-32} y={-17} width={64} height={40} rx={6} fill="none" {...s} />
      <circle cx={0} cy={3} r={15} fill="#2B2724" {...s} />
      <circle cx={0} cy={3} r={9.5} fill="#3D4A55" stroke="#8F8A84" strokeWidth={2} />
      <circle cx={-3} cy={0} r={3} fill="#F7F1E8" opacity={0.6} />
      <rect x={18} y={-13} width={9} height={6} rx={1} fill={PALETTE.butter} {...thin} />
      <circle cx={-22} cy={-11} r={3} fill="#8F8A84" {...thin} />
    </g>
  ),
  "music-note": () => (
    <g>
      <circle cx={-2} cy={-40} r={4} fill="none" stroke="#C9A75A" strokeWidth={2.4} />
      <path d="M-12 18 L-12 -26 L18 -34 L18 10" fill="none" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <path d="M-12 -26 L18 -34 L18 -24 L-12 -16Z" fill="#D4B160" {...s} />
      <ellipse cx={-19} cy={20} rx={10} ry={7.5} fill="#D4B160" transform="rotate(-20 -19 20)" {...s} />
      <ellipse cx={11} cy={12} rx={10} ry={7.5} fill="#D4B160" transform="rotate(-20 11 12)" {...s} />
      <path d="M-24 17 C-22 14 -18 13 -15 14" stroke="#F4E4B5" strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  ),
  house: ({ c }) => (
    <g>
      <rect x={12} y={-34} width={8} height={16} fill="#806451" {...s} />
      <rect x={-24} y={-6} width={48} height={36} fill={c.hex} {...s} />
      <path d="M-32 -2 L0 -32 L32 -2Z" fill={PALETTE.burgundy} {...s} />
      <path d="M-24 -6 L0 -28 L24 -6" stroke="#9C5F6C" strokeWidth={1.4} fill="none" />
      <rect x={-6} y={10} width={12} height={20} rx={5} fill="#806451" {...thin} />
      <rect x={-19} y={4} width={10} height={10} fill="#F4E4B5" {...thin} />
      <path d="M-14 4 L-14 14 M-19 9 L-9 9" stroke={INK} strokeWidth={1} />
      <rect x={10} y={4} width={10} height={10} fill="#F4E4B5" {...thin} />
      <path d="M15 4 L15 14 M10 9 L20 9" stroke={INK} strokeWidth={1} />
    </g>
  ),
  "gift-box": ({ c }) => (
    <g>
      <rect x={-24} y={-8} width={48} height={36} fill={c.hex} {...s} />
      <rect x={-28} y={-18} width={56} height={12} fill={c.light} {...s} />
      <rect x={-5} y={-18} width={10} height={46} fill={PALETTE.ivory} {...thin} />
      <path d="M0 -18 C-18 -34 -26 -22 -10 -18Z M0 -18 C18 -34 26 -22 10 -18Z" fill={PALETTE.ivory} {...s} />
      <circle cx={0} cy={-18} r={3.6} fill={PALETTE.butter} {...thin} />
    </g>
  ),
  "heart-charm": ({ c }) => (
    <g>
      <circle cx={0} cy={-30} r={5} fill="none" stroke="#C9A75A" strokeWidth={2.6} />
      <path d="M0 30 C-28 10 -34 -6 -24 -18 C-16 -28 -4 -24 0 -14 C4 -24 16 -28 24 -18 C34 -6 28 10 0 30Z" fill={c.hex} {...s} />
      <path d="M-18 -12 C-15 -18 -9 -19 -6 -15" stroke={c.light} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ),
  star: () => (
    <g>
      <path d="M0 -36 L10 -12 L36 -11 L15 5 L23 31 L0 16 L-23 31 L-15 5 L-36 -11 L-10 -12Z" fill="#E6CC88" {...s} />
      <path d="M-4 -20 L-8 -10 M-20 -6 L-12 -6" stroke="#F7EAC2" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  moon: ({ c }) => (
    <g>
      <path d="M8 -34 C-22 -32 -32 2 -16 22 C-4 36 20 34 30 18 C6 22 -10 0 8 -34Z" fill={c.hex} {...s} />
      <path d="M-10 0 Q-6 4 -2 0" stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <circle cx={-8} cy={8} r={3} fill="#E7B9B4" opacity={0.7} />
      <path d="M22 -22 L24 -16 L30 -14 L24 -12 L22 -6 L20 -12 L14 -14 L20 -16Z" fill={PALETTE.butter} {...thin} />
    </g>
  ),
  butterfly: ({ c }) => (
    <g>
      <path d="M-2 -4 C-14 -30 -40 -30 -36 -10 C-34 2 -16 4 -2 0Z" fill={c.hex} {...s} />
      <path d="M2 -4 C14 -30 40 -30 36 -10 C34 2 16 4 2 0Z" fill={c.hex} {...s} />
      <path d="M-2 2 C-18 4 -30 18 -20 26 C-12 32 -4 18 -2 6Z" fill={c.deep} {...s} />
      <path d="M2 2 C18 4 30 18 20 26 C12 32 4 18 2 6Z" fill={c.deep} {...s} />
      <circle cx={-22} cy={-14} r={3.6} fill={PALETTE.ivory} />
      <circle cx={22} cy={-14} r={3.6} fill={PALETTE.ivory} />
      <circle cx={-14} cy={16} r={2.4} fill={PALETTE.ivory} opacity={0.8} />
      <circle cx={14} cy={16} r={2.4} fill={PALETTE.ivory} opacity={0.8} />
      <ellipse cx={0} cy={2} rx={2.6} ry={14} fill={INK} />
      <path d="M-1 -11 C-4 -20 -8 -24 -12 -24 M1 -11 C4 -20 8 -24 12 -24" stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),

  /* ----------------------------- sweet things ----------------------------- */
  strawberry: () => (
    <g>
      <path d="M0 28 C-22 16 -26 -6 -17 -15 C-9 -21 9 -21 17 -15 C26 -6 22 16 0 28Z" fill="#C94F4F" {...s} />
      {[[-10, -6], [0, -8], [10, -6], [-14, 4], [-4, 2], [6, 3], [14, 5], [-8, 12], [3, 13], [-1, 21]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={1.4} ry={2} fill="#F2D48A" />
      ))}
      <path d="M0 -14 L-12 -22 L-4 -18 L-6 -28 L0 -19 L6 -28 L4 -18 L12 -22Z" fill={LEAF} {...thin} />
      <path d="M0 -20 L1 -30" stroke={LEAF_DEEP} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-14 -6 C-14 -10 -10 -13 -7 -13" stroke="#E68A86" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  cherry: () => (
    <g>
      <path d="M-12 8 C-10 -10 0 -22 6 -32 M12 10 C10 -8 8 -20 6 -32" stroke={LEAF_DEEP} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d="M6 -32 C16 -40 28 -34 26 -26 C16 -24 10 -28 6 -32Z" fill={LEAF} {...thin} />
      <circle cx={-12} cy={16} r={12} fill="#8E2F3C" {...s} />
      <circle cx={13} cy={18} r={12} fill="#9C3644" {...s} />
      <path d="M-18 10 C-16 7 -13 6 -10 7 M7 12 C9 9 12 8 15 9" stroke="#D17A85" strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </g>
  ),
  peach: () => (
    <g>
      <circle cx={0} cy={4} r={24} fill="#EBB48D" {...s} />
      <circle cx={8} cy={10} r={14} fill="#E09A7A" opacity={0.55} />
      <path d="M0 -20 C-6 -6 -6 14 0 28" stroke="#C78A62" strokeWidth={2} fill="none" />
      <path d="M0 -20 L2 -28" stroke="#6E5442" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M2 -26 C10 -36 24 -32 22 -24 C14 -20 6 -22 2 -26Z" fill={LEAF} {...thin} />
      <path d="M-14 -8 C-12 -12 -8 -14 -4 -14" stroke="#F6D4BB" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ),
  cupcake: ({ c }) => (
    <g>
      <path d="M-20 4 L20 4 L14 32 L-14 32Z" fill="#E3C49E" {...s} />
      <path d="M-12 6 L-9 30 M-4 6 L-3 30 M4 6 L3 30 M12 6 L9 30" stroke="#C9A57C" strokeWidth={1.4} />
      <path d="M-24 6 C-30 -4 -20 -12 -14 -10 C-14 -22 -2 -26 4 -20 C10 -28 24 -20 18 -10 C28 -10 30 2 22 6Z" fill={c.hex} {...s} />
      <path d="M-12 -2 C-6 2 4 2 10 -4" stroke={c.light} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={4} cy={-26} r={6} fill="#A3303E" {...s} />
      <path d="M4 -32 C6 -38 10 -40 12 -40" stroke={LEAF_DEEP} strokeWidth={1.6} fill="none" />
      {[[-14, -4, 30], [8, -12, -30], [14, -2, 60], [-6, -14, 0]].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width={5} height={1.8} rx={0.9} fill={i % 2 ? PALETTE.sage : PALETTE.butter} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
  ),
  chocolate: () => (
    <g>
      <path d="M-26 -26 L22 -30 L26 30 L-22 34Z" fill="#6B4A30" {...s} />
      <path d="M-24 -10 L24 -14 M-23 6 L25 2 M-2 -28 L2 32" stroke="#4D3320" strokeWidth={2} />
      <path d="M-22 4 L25 0 L26 30 L-22 34Z" fill="#C9A75A" {...s} />
      <path d="M-23 10 L25 6 L26 22 L-22 26Z" fill={PALETTE.burgundy} {...thin} />
      <path d="M-12 16 L14 14" stroke={PALETTE.ivory} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  ),
  candy: ({ c }) => (
    <g>
      <path d="M-16 0 L-38 -14 L-34 0 L-38 14Z" fill={c.light} {...s} />
      <path d="M16 0 L38 -14 L34 0 L38 14Z" fill={c.light} {...s} />
      <ellipse cx={0} cy={0} rx={18} ry={14} fill={c.hex} {...s} />
      <path d="M-10 -10 C-4 -2 -4 6 -10 10 M0 -14 C6 -4 6 4 0 14 M10 -10 C14 -2 14 4 10 10" stroke={c.light} strokeWidth={2.6} fill="none" />
    </g>
  ),
  cake: ({ c }) => (
    <g>
      <rect x={-26} y={6} width={52} height={24} rx={3} fill={PALETTE.ivory} {...s} />
      <path d="M-26 10 C-20 18 -14 10 -8 16 C-2 22 4 10 10 16 C16 22 20 12 26 16 L26 6 L-26 6Z" fill={c.hex} {...thin} />
      <rect x={-16} y={-14} width={32} height={20} rx={3} fill={PALETTE.ivory} {...s} />
      <path d="M-16 -10 C-10 -4 -4 -12 2 -6 C8 0 12 -10 16 -6 L16 -14 L-16 -14Z" fill={c.hex} {...thin} />
      <rect x={-2} y={-30} width={4} height={16} fill={PALETTE.sage} {...thin} />
      <path d="M0 -40 C4 -36 3 -32 0 -31 C-3 -32 -4 -36 0 -40Z" fill="#F2B54E" />
      <ellipse cx={0} cy={31} rx={32} ry={4} fill="#D8CBB6" {...thin} />
    </g>
  ),

  /* ------------------------------- memories ------------------------------- */
  polaroid: () => (
    <g>
      <rect x={-26} y={-32} width={52} height={62} rx={1.5} fill="#FBF8F2" {...s} />
      <rect x={-21} y={-27} width={42} height={40} fill="#E8B48A" />
      <rect x={-21} y={-27} width={42} height={18} fill="#D99C93" />
      <circle cx={6} cy={-4} r={7} fill="#F4D58A" />
      <path d="M-21 6 C-10 -2 0 4 8 0 C14 -3 18 2 21 0 L21 13 L-21 13Z" fill="#7F9170" />
      <path d="M-8 6 L-8 1 M-5 6 L-5 0" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <rect x={-21} y={-27} width={42} height={40} fill="none" stroke={INK} strokeWidth={1.2} />
      <path d="M-14 22 C-8 18 -2 24 6 20" stroke="#8C7E70" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  envelope: ({ c }) => (
    <g>
      <rect x={-30} y={-20} width={60} height={40} rx={2} fill={c.hex} {...s} />
      <path d="M-30 -20 L0 4 L30 -20" fill={c.light} {...s} />
      <path d="M-30 20 L-6 0 M30 20 L6 0" stroke={c.deep} strokeWidth={1.6} />
      <circle cx={0} cy={4} r={7} fill={PALETTE.burgundy} {...thin} />
      <path d="M-3 4 C-3 1 0 1 0 3 C0 1 3 1 3 4 C3 6 0 8 0 8 C0 8 -3 6 -3 4Z" fill="#B06C79" />
    </g>
  ),
  letter: () => (
    <g>
      <path d="M-24 -32 L18 -32 L26 -24 L26 32 L-24 32Z" fill="#F7F1E8" {...s} />
      <path d="M18 -32 L18 -24 L26 -24" fill="#E4D8C4" {...thin} />
      <path d="M-24 0 L26 0" stroke="#D8CBB6" strokeWidth={1.4} />
      {[-22, -14, -6, 8, 16, 24].map((y, i) => (
        <path key={i} d={`M-16 ${y} C-8 ${y - 2} 2 ${y + 2} ${i % 2 ? 10 : 16} ${y}`} stroke="#806451" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      ))}
    </g>
  ),
  ticket: ({ c }) => (
    <g>
      <path d="M-36 -16 L36 -16 L36 -6 A6 6 0 0 0 36 6 L36 16 L-36 16 L-36 6 A6 6 0 0 0 -36 -6Z" fill={c.hex} {...s} />
      <path d="M16 -16 L16 16" stroke={c.deep} strokeWidth={1.4} strokeDasharray="3 3" />
      <rect x={-28} y={-10} width={38} height={20} rx={2} fill="none" stroke={c.deep} strokeWidth={1.2} />
      <text x={-9} y={4} textAnchor="middle" fontFamily="'IBM Plex Mono', ui-monospace, monospace" fontSize={7.4} letterSpacing={1} fill={INK}>
        ADMIT ONE
      </text>
      <text x={26} y={3} textAnchor="middle" fontFamily="Georgia, serif" fontSize={9} fill={INK}>
        ★
      </text>
    </g>
  ),
  "photo-card": () => (
    <g>
      <rect x={-28} y={-24} width={56} height={46} fill="#FBF8F2" stroke={INK} strokeWidth={2.3} strokeDasharray="4 2.4" strokeLinejoin="round" />
      <rect x={-23} y={-19} width={46} height={30} fill="#BFD3DA" />
      <path d="M-23 0 C-12 -4 0 2 10 -2 C16 -4 20 -2 23 -3 L23 11 L-23 11Z" fill="#7E9CC4" />
      <path d="M-23 6 C-10 4 4 8 23 5 L23 11 L-23 11Z" fill="#E9D7B5" />
      <circle cx={14} cy={-11} r={4} fill="#F4D58A" />
      <rect x={-23} y={-19} width={46} height={30} fill="none" stroke={INK} strokeWidth={1.1} />
      <path d="M-14 17 L10 17" stroke="#8C7E70" strokeWidth={1.4} strokeLinecap="round" />
    </g>
  ),
  "initials-tag": ({ c, initials }) => (
    <g>
      <path d="M-2 -40 C-10 -48 -18 -40 -12 -32" stroke="#B9A385" strokeWidth={1.6} fill="none" />
      <path d="M-22 -18 L-8 -32 L22 -32 L22 30 L-22 30Z" fill={c.hex} {...s} />
      <circle cx={-8} cy={-22} r={3.4} fill={PALETTE.ivory} {...thin} />
      <text
        x={0}
        y={10}
        textAnchor="middle"
        fontFamily="var(--hw-messy), 'Caveat', 'Segoe Print', cursive"
        fontSize={initials.length > 2 ? 16 : 22}
        fill={INK}
      >
        {initials || "♥"}
      </text>
    </g>
  ),
};

const DEFAULT_COL: Col = { hex: PALETTE.rose, deep: "#9C6468", light: "#E2B9BA" };

export function ObjectArt({ type, colour, initials = "" }: { type: ObjectId; colour: ColourId | null; initials?: string }) {
  const draw = ART[type];
  const c = colour ? COLOURS[colour] : DEFAULT_COL;
  return draw ? draw({ c, initials }) : null;
}

/* ------------------------------------------------------------------ */
/* Greenery — always there, so a bouquet of three things still looks full */
/* ------------------------------------------------------------------ */

const SPRIGS: { x: number; y: number; r: number; s: number; kind: "eucalyptus" | "fern" | "leaf" }[] = [
  { x: 76, y: 140, r: -40, s: 1.1, kind: "eucalyptus" },
  { x: 324, y: 136, r: 38, s: 1.1, kind: "eucalyptus" },
  { x: 150, y: 70, r: -12, s: 0.9, kind: "fern" },
  { x: 256, y: 74, r: 14, s: 0.9, kind: "fern" },
  { x: 40, y: 236, r: -62, s: 0.9, kind: "leaf" },
  { x: 360, y: 232, r: 60, s: 0.9, kind: "leaf" },
  { x: 200, y: 52, r: 0, s: 0.8, kind: "eucalyptus" },
];

export function Greenery() {
  return (
    <g>
      {SPRIGS.map((g, i) => (
        <g key={i} transform={`translate(${g.x} ${g.y}) rotate(${g.r}) scale(${g.s})`}>
          {g.kind === "eucalyptus" && (
            <>
              <path d="M0 70 C2 30 -2 0 0 -46" stroke={LEAF_DEEP} strokeWidth={2.2} fill="none" />
              {[-36, -18, 0, 18, 36].map((y, j) => (
                <ellipse key={j} cx={j % 2 ? 9 : -9} cy={y} rx={10} ry={8} fill={j % 2 ? "#9DAE96" : "#8FA088"} stroke={LEAF_DEEP} strokeWidth={1.3} />
              ))}
            </>
          )}
          {g.kind === "fern" && (
            <>
              <path d="M0 60 C0 20 0 -10 0 -50" stroke={LEAF_DEEP} strokeWidth={2} fill="none" />
              {Array.from({ length: 9 }, (_, j) => {
                const y = -44 + j * 11;
                const w = 6 + j * 1.6;
                return (
                  <g key={j}>
                    <path d={`M0 ${y} C${-w * 0.6} ${y - 5} ${-w} ${y - 2} ${-w - 2} ${y + 2}`} stroke={LEAF_DEEP} strokeWidth={1.5} fill="none" />
                    <path d={`M0 ${y} C${w * 0.6} ${y - 5} ${w} ${y - 2} ${w + 2} ${y + 2}`} stroke={LEAF_DEEP} strokeWidth={1.5} fill="none" />
                  </g>
                );
              })}
            </>
          )}
          {g.kind === "leaf" && (
            <>
              <path d="M0 50 C-22 20 -18 -26 0 -50 C18 -26 22 20 0 50Z" fill={LEAF} stroke={LEAF_DEEP} strokeWidth={1.6} />
              <path d="M0 46 L0 -44" stroke={LEAF_DEEP} strokeWidth={1.2} />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

export { LEAF, LEAF_DEEP };
