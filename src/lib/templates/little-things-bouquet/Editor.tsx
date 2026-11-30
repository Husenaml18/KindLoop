"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { caveat } from "@/app/letterFonts";
import { clampPosition, placeFor, tidy } from "./arrange";
import { ObjectArt } from "./art";
import { Bouquet } from "./Bouquet";
import { CATEGORIES, LIBRARY, colourFor, libraryItem, type CategoryId, type LibraryItem, type ObjectId } from "./library";
import type { BouquetElement, LittleThingsBouquetContent } from "./schema";
import {
  COLOURS,
  HAND,
  LIMITS,
  PALETTE,
  RIBBON_COLOURS,
  RIBBON_COLOUR_IDS,
  RIBBON_STYLES,
  RIBBON_STYLE_IDS,
  WRAPS,
  WRAP_IDS,
  tileUrl,
  type ColourId,
} from "./theme";
import { LittleThingsBouquetView } from "./View";

/**
 * The Little Things Bouquet — the flower shop.
 *
 * Five steps in the order you'd do it at a counter: pick the paper, gather the
 * things, write on the tags, arrange it, add the card. Nothing here needs design
 * skill — every new thing drops into a sensible place, "Tidy" rearranges the lot,
 * and moving something is a tap on the bouquet rather than a fiddly drag.
 */

const PAPER = "#fffdf8";
const EDGE = "rgba(59,46,38,.14)";
const INK = PALETTE.ink;
const MUTED = "#857262";
const ACCENT = PALETTE.forest;

const stamp: CSSProperties = {
  fontFamily: "var(--font-ibm-plex-mono), monospace",
  fontSize: 9.5,
  letterSpacing: ".16em",
  textTransform: "uppercase",
  color: MUTED,
};
const field = "w-full rounded-lg px-3 py-2.5 text-[14px] outline-none";
const fieldStyle: CSSProperties = { background: "#fffefb", border: `1px solid ${EDGE}`, color: INK, fontFamily: "var(--font-space-grotesk), sans-serif" };

type Step = "wrap" | "add" | "personalise" | "arrange" | "message";
const STEPS: { id: Step; n: string; label: string }[] = [
  { id: "wrap", n: "01", label: "Wrapping" },
  { id: "add", n: "02", label: "Add little things" },
  { id: "personalise", n: "03", label: "Notes & details" },
  { id: "arrange", n: "04", label: "Arrange" },
  { id: "message", n: "05", label: "The card" },
];

let counter = 0;
/** Event handlers only — never during render. */
const newId = () => `el-${Date.now().toString(36)}-${++counter}`;

export function LittleThingsBouquetEditor({
  value,
  onChange,
}: {
  value: LittleThingsBouquetContent;
  onChange: (v: LittleThingsBouquetContent) => void;
  uploadPhoto: (file: File) => Promise<string>;
}) {
  const [step, setStep] = useState<Step>("wrap");
  const [category, setCategory] = useState<CategoryId>("flowers");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [preview, setPreview] = useState<"bouquet" | "theirs">("bouquet");
  const [viewKey, setViewKey] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  const patch = (p: Partial<LittleThingsBouquetContent>) => onChange({ ...value, ...p });
  const elements = value.elements;
  const selected = elements.find((e) => e.id === selectedId) ?? null;
  const full = elements.length >= LIMITS.elements;

  const setElement = (id: string, p: Partial<BouquetElement>) =>
    patch({ elements: elements.map((e) => (e.id === id ? { ...e, ...p } : e)) });

  const add = (item: LibraryItem) => {
    if (full) return;
    const pos = placeFor(item.id, elements, elements.length);
    const el: BouquetElement = { id: newId(), type: item.id as ObjectId, colour: "", note: "", initials: "", ...pos };
    patch({ elements: [...elements, el] });
    setSelectedId(el.id);
    setFlash(`${item.label} added — find it on the bouquet.`);
  };

  const duplicate = (el: BouquetElement) => {
    if (full) return;
    const p = clampPosition(el.x + 7, el.y + 4);
    const copy = { ...el, id: newId(), note: "", ...p, rotation: Math.max(-35, Math.min(35, el.rotation + 8)) };
    patch({ elements: [...elements, copy] });
    setSelectedId(copy.id);
  };

  const remove = (id: string) => {
    patch({ elements: elements.filter((e) => e.id !== id) });
    setSelectedId(null);
  };

  const select = (id: string) => {
    setSelectedId(id);
    if (step !== "personalise" && step !== "arrange") setStep("personalise");
  };

  const placeSelected = (x: number, y: number) => {
    if (selected) setElement(selected.id, { x, y });
  };

  const nudge = (dx: number, dy: number) => {
    if (!selected) return;
    setElement(selected.id, clampPosition(selected.x + dx, selected.y + dy));
  };

  return (
    <div className={`${caveat.variable} flex flex-col gap-6`}>
      <div className="flex flex-wrap gap-2">
        {STEPS.map((s) => {
          const on = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className="flex cursor-pointer items-center gap-2.5 rounded-full px-4"
              style={{ minHeight: 42, background: on ? ACCENT : PAPER, color: on ? PALETTE.ivory : INK, border: `1px solid ${on ? ACCENT : EDGE}`, fontSize: 13 }}
            >
              <span style={{ ...stamp, color: on ? "rgba(247,241,232,.7)" : "#a8927a" }}>{s.n}</span>
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
        <div className="min-w-0 rounded-2xl p-4 sm:p-5" style={{ background: PAPER, border: `1px solid ${EDGE}` }}>
          {/* ---------------- 01 wrapping ---------------- */}
          {step === "wrap" && (
            <div className="flex flex-col gap-5">
              <Note>Pick the paper and the ribbon. Everything else sits inside them.</Note>
              <div className="grid grid-cols-2 gap-3">
                {WRAP_IDS.map((id) => {
                  const w = WRAPS[id];
                  const on = value.wrappingStyle === id;
                  return (
                    <button key={id} type="button" onClick={() => patch({ wrappingStyle: id })} aria-pressed={on}
                      className="cursor-pointer overflow-hidden rounded-xl text-left"
                      style={{ border: `1.5px solid ${on ? ACCENT : EDGE}`, background: "#fffefb" }}>
                      <span className="block h-16" style={{ background: `url("${tileUrl(w)}"), ${w.paper}`, backgroundSize: `${w.tileSize}px` }} />
                      <span className="block p-3">
                        <span className="block text-[13.5px]" style={{ color: INK }}>{w.label}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug" style={{ color: MUTED }}>{w.blurb}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <span className="mb-2 block" style={stamp}>Ribbon</span>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_STYLE_IDS.map((id) => (
                    <Chip key={id} on={value.ribbonStyle === id} onClick={() => patch({ ribbonStyle: id })}>{RIBBON_STYLES[id].label}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-2 block" style={stamp}>Ribbon colour</span>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLOUR_IDS.map((id) => (
                    <Swatch key={id} hex={RIBBON_COLOURS[id].hex} label={RIBBON_COLOURS[id].label} on={value.ribbonColour === id} onClick={() => patch({ ribbonColour: id })} />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Who it's for">
                  <input className={field} style={fieldStyle} value={value.recipientName} maxLength={LIMITS.recipientName}
                    placeholder="Maya" onChange={(e) => patch({ recipientName: e.target.value })} />
                </Field>
                <Field label="On the little tag">
                  <input className={field} style={{ ...fieldStyle, fontFamily: HAND, fontSize: 19 }} value={value.tagText} maxLength={LIMITS.tagText}
                    placeholder="Just because." onChange={(e) => patch({ tagText: e.target.value })} />
                </Field>
              </div>
              <p className="m-0 text-[12px]" style={{ color: MUTED }}>
                Leave the tag blank and it will say “For {value.recipientName.trim() || "…"}” — or nothing at all if there&apos;s no name either.
              </p>
            </div>
          )}

          {/* ---------------- 02 add ---------------- */}
          {step === "add" && (
            <div className="flex flex-col gap-4">
              <Note>Anything that reminds you of them. Tap to add it — it finds its own place, and you can move it later.</Note>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <Chip key={c.id} on={category === c.id} onClick={() => setCategory(c.id)}>{c.label}</Chip>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {LIBRARY.filter((i) => i.category === category).map((item) => (
                  <button key={item.id} type="button" onClick={() => add(item)} disabled={full}
                    className="flex cursor-pointer flex-col items-center gap-1 rounded-xl p-2 disabled:cursor-default disabled:opacity-40"
                    style={{ border: `1px solid ${EDGE}`, background: "#fffefb", minHeight: 96 }}>
                    <svg viewBox="-55 -55 110 110" width={56} height={56} aria-hidden>
                      <ObjectArt type={item.id} colour={colourFor(item, "")} initials="AB" />
                    </svg>
                    <span className="text-center text-[12px] leading-tight" style={{ color: INK }}>{item.label}</span>
                  </button>
                ))}
              </div>
              <p role="status" className="m-0 text-[12.5px]" style={{ color: full ? PALETTE.burgundy : MUTED }}>
                {full
                  ? `That's ${LIMITS.elements} — a full bouquet. Remove something to make room.`
                  : flash ?? `${elements.length} of ${LIMITS.elements} little things.`}
              </p>
            </div>
          )}

          {/* ---------------- 03 notes & details ---------------- */}
          {step === "personalise" && (
            <div className="flex flex-col gap-4">
              <Note>Pick a thing — here or on the bouquet — and tuck a note into it. Notes are optional.</Note>
              <ThingPicker elements={elements} selectedId={selectedId} onPick={setSelectedId} />
              {selected ? (
                <ThingDetails
                  el={selected}
                  full={full}
                  onChange={(p) => setElement(selected.id, p)}
                  onDuplicate={() => duplicate(selected)}
                  onRemove={() => remove(selected.id)}
                />
              ) : (
                elements.length > 0 && <Note>Tap one of them above.</Note>
              )}
            </div>
          )}

          {/* ---------------- 04 arrange ---------------- */}
          {step === "arrange" && (
            <div className="flex flex-col gap-4">
              <Note>Pick a thing below, then tap anywhere on the bouquet to move it there — even on top of something else. The arrows nudge it.</Note>
              <ThingPicker elements={elements} selectedId={selectedId} onPick={setSelectedId} />
              {selected ? (
                <div className="flex flex-wrap items-start gap-5">
                  <div className="grid grid-cols-3 gap-1.5" aria-label="Nudge">
                    <span />
                    <Pad label="Move up" onClick={() => nudge(0, -3)}>↑</Pad>
                    <span />
                    <Pad label="Move left" onClick={() => nudge(-3, 0)}>←</Pad>
                    <span className="flex items-center justify-center text-[10px]" style={{ color: MUTED }}>{selected.x},{selected.y}</span>
                    <Pad label="Move right" onClick={() => nudge(3, 0)}>→</Pad>
                    <span />
                    <Pad label="Move down" onClick={() => nudge(0, 3)}>↓</Pad>
                    <span />
                  </div>
                  <div className="flex min-w-[180px] flex-1 flex-col gap-3">
                    <div>
                      <span className="mb-1.5 block" style={stamp}>Depth</span>
                      <div className="flex flex-wrap gap-1.5">
                        {[1, 2, 3].map((l) => (
                          <Chip key={l} on={selected.layer === l} onClick={() => setElement(selected.id, { layer: l })}>
                            {l === 1 ? "Behind" : l === 2 ? "Middle" : "In front"}
                          </Chip>
                        ))}
                      </div>
                    </div>
                    <Slider label="Size" min={0.6} max={1.5} step={0.05} value={selected.scale} onChange={(v) => setElement(selected.id, { scale: v })} />
                    <Slider label="Tilt" min={-35} max={35} step={1} value={selected.rotation} onChange={(v) => setElement(selected.id, { rotation: v })} />
                  </div>
                </div>
              ) : null}
              {elements.length > 1 && (
                <button type="button" onClick={() => patch({ elements: tidy(elements) })}
                  className="cursor-pointer self-start rounded-full px-4 text-[13px]"
                  style={{ minHeight: 42, background: "transparent", border: `1px solid ${ACCENT}`, color: ACCENT }}>
                  ✿ Tidy the whole bouquet
                </button>
              )}
            </div>
          )}

          {/* ---------------- 05 the card ---------------- */}
          {step === "message" && (
            <div className="flex flex-col gap-3">
              <Note>The little card tucked in at the end — opened after they&apos;ve explored. Optional.</Note>
              <textarea className={field} style={{ ...fieldStyle, fontFamily: HAND, fontSize: 21, lineHeight: 1.3, minHeight: 170 }}
                value={value.finalMessage} maxLength={LIMITS.finalMessage} rows={6}
                placeholder="I couldn't find a bouquet that contained everything I wanted to tell you, so I made one."
                onChange={(e) => patch({ finalMessage: e.target.value })} />
              <span className="text-right" style={{ ...stamp, fontSize: 8.5 }}>{value.finalMessage.length} / {LIMITS.finalMessage}</span>
            </div>
          )}
        </div>

        {/* ---------------- preview ---------------- */}
        <div className="flex min-w-0 flex-col gap-2 xl:sticky xl:top-6 xl:self-start">
          <div className="flex items-center justify-between gap-2 px-1">
            <span style={stamp}>Preview</span>
            <div className="flex gap-1.5">
              <Chip on={preview === "bouquet"} onClick={() => setPreview("bouquet")}>The bouquet</Chip>
              <Chip on={preview === "theirs"} onClick={() => { setPreview("theirs"); setViewKey((k) => k + 1); }}>Their view</Chip>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl" style={{ border: `1px solid ${EDGE}` }}>
            {preview === "bouquet" ? (
              <div className="flex justify-center px-4 py-5" style={{ background: `radial-gradient(ellipse at 50% 30%, #FBF6EE, ${PALETTE.table} 70%)` }}>
                <div style={{ width: "min(100%, 400px)" }}>
                  <Bouquet
                    content={value}
                    mode="edit"
                    selectedId={selectedId}
                    onSelect={select}
                    onPlace={step === "arrange" ? placeSelected : undefined}
                    placing={step === "arrange" && Boolean(selected)}
                  />
                </div>
              </div>
            ) : (
              <div style={{ height: "min(80vh, 780px)", overflowY: "auto" }}>
                <LittleThingsBouquetView key={viewKey} content={value} embedded />
              </div>
            )}
          </div>
          <p className="m-0 px-1" style={{ fontSize: 11.5, lineHeight: 1.5, color: MUTED }}>
            {preview === "bouquet"
              ? selected && step === "arrange"
                ? `Tap anywhere on the bouquet to move the ${libraryItem(selected.type)?.label.toLowerCase()} there.`
                : step === "arrange"
                  ? "Pick a thing above, then tap where it should go."
                  : "Tap anything on the bouquet to select it."
              : "Exactly what they'll see. Tap things to read their notes; “Wrap it up again” replays the opening."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ThingPicker({ elements, selectedId, onPick }: { elements: BouquetElement[]; selectedId: string | null; onPick: (id: string) => void }) {
  if (elements.length === 0) return <Note>Nothing in the bouquet yet — add a few little things first.</Note>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {elements.map((el) => {
        const item = libraryItem(el.type);
        if (!item) return null;
        const on = el.id === selectedId;
        return (
          <button key={el.id} type="button" onClick={() => onPick(el.id)} aria-pressed={on}
            className="flex cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-[12.5px]"
            style={{ minHeight: 42, background: on ? ACCENT : "#fffefb", color: on ? PALETTE.ivory : INK, border: `1px solid ${on ? ACCENT : EDGE}` }}>
            <svg viewBox="-55 -55 110 110" width={30} height={30} aria-hidden style={{ background: "#fffdf8", borderRadius: 999 }}>
              <ObjectArt type={el.type as ObjectId} colour={colourFor(item, el.colour)} initials={el.initials} />
            </svg>
            {item.label}
            {el.note.trim() && <span aria-label="has a note" title="has a note">✎</span>}
          </button>
        );
      })}
    </div>
  );
}

function ThingDetails({
  el,
  full,
  onChange,
  onDuplicate,
  onRemove,
}: {
  el: BouquetElement;
  full: boolean;
  onChange: (p: Partial<BouquetElement>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const item = libraryItem(el.type)!;
  return (
    <div className="flex flex-col gap-4 rounded-xl p-4" style={{ background: "rgba(135,151,122,.08)", border: `1px solid ${EDGE}` }}>
      <Field label={`A note on the ${item.label.toLowerCase()}`}>
        <textarea className={field} style={{ ...fieldStyle, fontFamily: HAND, fontSize: 20, lineHeight: 1.25, minHeight: 92 }}
          value={el.note} maxLength={LIMITS.note} rows={3} placeholder={item.idea}
          onChange={(e) => onChange({ note: e.target.value })} />
        <span className="mt-1 flex items-center justify-between gap-2">
          {!el.note.trim() ? (
            <button type="button" onClick={() => onChange({ note: item.idea })}
              className="cursor-pointer rounded-md border-0 bg-transparent px-1 text-left text-[12px] underline underline-offset-2" style={{ color: ACCENT, minHeight: 32 }}>
              Use the suggestion
            </button>
          ) : <span />}
          <span style={{ ...stamp, fontSize: 8.5 }}>{el.note.length} / {LIMITS.note}</span>
        </span>
      </Field>

      {item.initials && (
        <Field label="Initials on the tag">
          <input className={field} style={{ ...fieldStyle, fontFamily: HAND, fontSize: 20 }} value={el.initials} maxLength={LIMITS.initials}
            placeholder="M + J" onChange={(e) => onChange({ initials: e.target.value })} />
        </Field>
      )}

      {item.colours.length > 1 && (
        <div>
          <span className="mb-2 block" style={stamp}>Colour</span>
          <div className="flex flex-wrap gap-2">
            {item.colours.map((id: ColourId) => (
              <Swatch key={id} hex={COLOURS[id].hex} label={COLOURS[id].label} on={colourFor(item, el.colour) === id} onClick={() => onChange({ colour: id })} />
            ))}
          </div>
        </div>
      )}

      <Slider label="Size" min={0.6} max={1.5} step={0.05} value={el.scale} onChange={(v) => onChange({ scale: v })} />

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onDuplicate} disabled={full}
          className="cursor-pointer rounded-full px-4 text-[13px] disabled:opacity-40" style={{ minHeight: 42, background: "#fffefb", border: `1px solid ${EDGE}`, color: INK }}>
          Duplicate
        </button>
        <button type="button" onClick={onRemove}
          className="cursor-pointer rounded-full px-4 text-[13px]" style={{ minHeight: 42, background: "transparent", border: `1px solid ${PALETTE.burgundy}`, color: PALETTE.burgundy }}>
          Remove from bouquet
        </button>
      </div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="m-0" style={{ fontSize: 13.5, lineHeight: 1.6, color: "#6E5B4C" }}>{children}</p>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block" style={stamp}>{label}</span>
      {children}
    </label>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className="cursor-pointer rounded-full px-3.5 text-[12.5px]"
      style={{ minHeight: 40, background: on ? ACCENT : "#fffefb", color: on ? PALETTE.ivory : INK, border: `1px solid ${on ? ACCENT : EDGE}` }}>
      {children}
    </button>
  );
}

function Swatch({ hex, label, on, onClick }: { hex: string; label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} title={label}
      className="flex cursor-pointer items-center justify-center rounded-full"
      style={{ width: 40, height: 40, background: "#fffefb", border: `2px solid ${on ? ACCENT : "transparent"}` }}>
      <span className="block rounded-full" style={{ width: 28, height: 28, background: hex, boxShadow: "inset 0 0 0 1px rgba(59,46,38,.25)" }} />
    </button>
  );
}

function Pad({ children, onClick, label }: { children: ReactNode; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label}
      className="flex cursor-pointer items-center justify-center rounded-lg text-[16px]"
      style={{ width: 44, height: 44, background: "#fffefb", border: `1px solid ${EDGE}`, color: INK }}>
      {children}
    </button>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3">
      <span className="w-10 shrink-0" style={stamp}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="w-full" style={{ accentColor: ACCENT, minHeight: 32 }} aria-label={label} />
    </label>
  );
}
