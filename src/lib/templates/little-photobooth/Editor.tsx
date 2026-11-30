"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { caveat } from "@/app/letterFonts";
import { FinishedPhoto, Strip } from "./parts";
import { MAX_PHOTOS, stripPhotos, type BoothPhoto, type LittlePhotoboothContent } from "./schema";
import { BOOTH, FINISHES, FINISH_IDS, HAND, LIMITS, STRIPS, STRIP_IDS, filterCss } from "./theme";
import { LittlePhotoboothView } from "./View";

/**
 * The Little Photobooth — the darkroom.
 *
 * Five steps in the order a real strip gets made: load the film, pick the
 * chemistry, pick the paper, write on the back, print the footer. The preview is
 * the real thing twice over — the finished print, and the whole booth the
 * recipient walks through — so nothing here can promise what the gift won't do.
 */

const PAPER = "#fffdf8";
const EDGE = "rgba(48,41,35,.14)";
const INK = BOOTH.espresso;
const MUTED = "#857262";
const ACCENT = BOOTH.burgundy;

const stamp: CSSProperties = {
  fontFamily: "var(--font-ibm-plex-mono), monospace",
  fontSize: 9.5,
  letterSpacing: ".16em",
  textTransform: "uppercase",
  color: MUTED,
};
const field = "w-full rounded-lg px-3 py-2.5 text-[14px] outline-none";
const fieldStyle: CSSProperties = {
  background: "#fffefb",
  border: `1px solid ${EDGE}`,
  color: INK,
  fontFamily: "var(--font-space-grotesk), sans-serif",
};

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT_ATTR = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

type Step = "photos" | "finish" | "strip" | "captions" | "print";
const STEPS: { id: Step; n: string; label: string }[] = [
  { id: "photos", n: "01", label: "Photographs" },
  { id: "finish", n: "02", label: "The finish" },
  { id: "strip", n: "03", label: "The strip" },
  { id: "captions", n: "04", label: "Captions" },
  { id: "print", n: "05", label: "The print" },
];

let idCounter = 0;
/** Called from event handlers only — never during render. */
function newPhotoId() {
  idCounter += 1;
  return `ph-${Date.now().toString(36)}-${idCounter}`;
}

export function LittlePhotoboothEditor({
  value,
  onChange,
  uploadPhoto,
}: {
  value: LittlePhotoboothContent;
  onChange: (v: LittlePhotoboothContent) => void;
  uploadPhoto: (file: File) => Promise<string>;
}) {
  const [step, setStep] = useState<Step>("photos");
  const [preview, setPreview] = useState<"print" | "booth">("print");
  const [boothKey, setBoothKey] = useState(0);

  /*
   * Uploads finish whenever they finish, and several can be in flight at once.
   * Each one merges into the *latest* content, not the content from when it
   * started — otherwise two uploads finishing together would overwrite each
   * other and a photo would silently vanish.
   */
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const commit = (next: LittlePhotoboothContent) => {
    latest.current = next;
    onChange(next);
  };
  const patch = (p: Partial<LittlePhotoboothContent>) => commit({ ...latest.current, ...p });

  const filled = stripPhotos(value).length;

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
              style={{
                minHeight: 42,
                background: on ? ACCENT : PAPER,
                color: on ? "#fff" : INK,
                border: `1px solid ${on ? ACCENT : EDGE}`,
                fontSize: 13,
                transition: "background .2s ease, color .2s ease",
              }}
            >
              <span style={{ ...stamp, color: on ? "rgba(255,255,255,.72)" : "#a8927a" }}>{s.n}</span>
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <div className="min-w-0 rounded-2xl p-4 sm:p-5" style={{ background: PAPER, border: `1px solid ${EDGE}` }}>
          {step === "photos" && (
            <PhotosStep value={value} latest={latest} commit={commit} uploadPhoto={uploadPhoto} filled={filled} />
          )}

          {step === "finish" && (
            <div className="flex flex-col gap-4">
              <Note>The chemistry. Your originals are never changed — this is applied as they’re shown and printed.</Note>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FINISH_IDS.map((id) => {
                  const f = FINISHES[id];
                  const on = value.finish === id;
                  const sample = stripPhotos(value)[0];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patch({ finish: id })}
                      aria-pressed={on}
                      className="cursor-pointer overflow-hidden rounded-xl text-left"
                      style={{ border: `1.5px solid ${on ? ACCENT : EDGE}`, background: "#fffefb" }}
                    >
                      <div className="relative" style={{ aspectRatio: "16 / 9" }}>
                        {sample ? (
                          <FinishedPhoto photo={sample} finish={f} alt="" />
                        ) : (
                          <span className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${f.swatch[0]}, ${f.swatch[1]})` }} />
                        )}
                      </div>
                      <div className="p-3">
                        <span className="block text-[13.5px]" style={{ color: INK }}>{f.label}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug" style={{ color: MUTED }}>{f.blurb}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === "strip" && (
            <div className="flex flex-col gap-5">
              <Note>The paper it’s printed on, and which way the strip runs.</Note>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {STRIP_IDS.map((id) => {
                  const s = STRIPS[id];
                  const on = value.stripStyle === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patch({ stripStyle: id })}
                      aria-pressed={on}
                      className="flex cursor-pointer items-center gap-3 rounded-xl p-3 text-left"
                      style={{ border: `1.5px solid ${on ? ACCENT : EDGE}`, background: "#fffefb" }}
                    >
                      <span
                        aria-hidden
                        className="flex shrink-0 flex-col gap-[3px] p-[5px]"
                        style={{
                          width: 30,
                          background: s.paper,
                          boxShadow: "0 2px 6px rgba(0,0,0,.18)",
                          borderRadius: s.scallop ? 6 : 1,
                          outline: s.sprockets ? "2px dotted rgba(234,224,210,.6)" : "none",
                          outlineOffset: -4,
                        }}
                      >
                        {[0, 1, 2].map((i) => (
                          <span key={i} style={{ height: 11, background: s.sprockets ? "#5a524a" : "#8b7766", opacity: 0.8 }} />
                        ))}
                      </span>
                      <span>
                        <span className="block text-[13.5px]" style={{ color: INK }}>{s.label}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug" style={{ color: MUTED }}>{s.blurb}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <span className="mb-2 block" style={stamp}>Orientation</span>
                <div className="flex flex-wrap gap-2">
                  {(["vertical", "horizontal"] as const).map((o) => (
                    <Chip key={o} on={value.orientation === o} onClick={() => patch({ orientation: o })}>
                      {o === "vertical" ? "Vertical — the classic" : "Horizontal"}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === "captions" && (
            <div className="flex flex-col gap-4">
              <Note>A line under each photo, in handwriting. Leave any of them blank — the strip closes up neatly.</Note>
              {stripPhotos(value).length === 0 && <Note>Add photographs first, and a caption box appears for each.</Note>}
              {stripPhotos(value).map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="relative shrink-0 overflow-hidden rounded-md" style={{ width: 64, height: 50 }}>
                    <FinishedPhoto photo={p} finish={FINISHES[value.finish]} alt="" />
                  </span>
                  <Field label={`Photo ${String(i + 1).padStart(2, "0")}`} grow>
                    <input
                      className={field}
                      style={{ ...fieldStyle, fontFamily: HAND, fontSize: 20 }}
                      value={p.caption}
                      maxLength={LIMITS.caption}
                      placeholder={CAPTION_IDEAS[i % CAPTION_IDEAS.length]}
                      onChange={(e) => {
                        const caption = e.target.value;
                        commit({
                          ...latest.current,
                          photos: latest.current.photos.map((x) => (x.id === p.id ? { ...x, caption } : x)),
                        });
                      }}
                    />
                  </Field>
                </div>
              ))}
            </div>
          )}

          {step === "print" && (
            <div className="flex flex-col gap-4">
              <Note>What’s printed at the foot of the strip, and the note you tuck in with it. All optional.</Note>
              <Field label="Footer title">
                <input className={field} style={fieldStyle} value={value.footerTitle} maxLength={LIMITS.footerTitle}
                  placeholder="The Us Collection" onChange={(e) => patch({ footerTitle: e.target.value })} />
              </Field>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Names or initials">
                  <input className={field} style={fieldStyle} value={value.names} maxLength={LIMITS.names}
                    placeholder="Ana & Leah" onChange={(e) => patch({ names: e.target.value })} />
                </Field>
                <Field label="Date">
                  <input className={field} style={fieldStyle} value={value.date} maxLength={LIMITS.date}
                    placeholder="Est. 2024" onChange={(e) => patch({ date: e.target.value })} />
                </Field>
              </div>
              <Field label="A note to go with it">
                <textarea className={field} style={{ ...fieldStyle, fontFamily: HAND, fontSize: 21, lineHeight: 1.3, minHeight: 130 }}
                  value={value.message} maxLength={LIMITS.message} rows={5}
                  placeholder="Some moments deserve a second look."
                  onChange={(e) => patch({ message: e.target.value })} />
                <span className="mt-1 block text-right" style={{ ...stamp, fontSize: 8.5 }}>
                  {value.message.length} / {LIMITS.message}
                </span>
              </Field>
              <label className="flex cursor-pointer items-center gap-3" style={{ minHeight: 40 }}>
                <input type="checkbox" checked={value.soundEnabled} onChange={(e) => patch({ soundEnabled: e.target.checked })}
                  className="h-4 w-4" style={{ accentColor: ACCENT }} />
                <span className="text-[13.5px]" style={{ color: INK }}>
                  Booth sounds on to start
                  <span className="block text-[12px]" style={{ color: MUTED }}>Shutter, curtain and printer. They can always switch them off.</span>
                </span>
              </label>
            </div>
          )}
        </div>

        {/* ---------------- the preview ---------------- */}
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span style={stamp}>Preview</span>
            <div className="flex gap-1.5">
              <Chip on={preview === "print"} onClick={() => setPreview("print")}>The print</Chip>
              <Chip
                on={preview === "booth"}
                onClick={() => {
                  setPreview("booth");
                  setBoothKey((k) => k + 1);
                }}
              >
                The booth
              </Chip>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl" style={{ border: `1px solid ${EDGE}` }}>
            {preview === "print" ? (
              <div
                className="flex justify-center overflow-y-auto px-6 py-8"
                style={{
                  maxHeight: "min(78vh, 760px)",
                  background: `radial-gradient(ellipse at 50% 20%, #3b302a, ${BOOTH.espresso} 60%, ${BOOTH.film})`,
                }}
              >
                <div style={{ width: value.orientation === "vertical" ? "min(280px, 70vw)" : "100%" }}>
                  <Strip content={value} placeholders />
                </div>
              </div>
            ) : (
              <div style={{ height: "min(78vh, 760px)", overflowY: "auto" }}>
                <LittlePhotoboothView key={boothKey} content={value} embedded />
              </div>
            )}
          </div>
          <p className="m-0 px-1" style={{ fontSize: 11.5, lineHeight: 1.5, color: MUTED }}>
            {preview === "print"
              ? "The strip exactly as it prints — and as it downloads."
              : "The real booth, as they’ll walk through it. Switch tabs to restart it."}
          </p>
        </div>
      </div>
    </div>
  );
}

const CAPTION_IDEAS = [
  "The beginning of our nonsense.",
  "That one unforgettable day.",
  "Us being us.",
  "A moment worth keeping.",
  "Still laughing about this.",
];

/* ------------------------------------------------------------------ */
/* Step 1 — the photographs                                            */
/* ------------------------------------------------------------------ */

type SlotState = { kind: "uploading" } | { kind: "failed"; text: string };

function PhotosStep({
  value,
  latest,
  commit,
  uploadPhoto,
  filled,
}: {
  value: LittlePhotoboothContent;
  latest: React.RefObject<LittlePhotoboothContent>;
  commit: (v: LittlePhotoboothContent) => void;
  uploadPhoto: (file: File) => Promise<string>;
  filled: number;
}) {
  const [slots, setSlots] = useState<Record<number, SlotState>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const multiRef = useRef<HTMLInputElement>(null);
  const count = value.photoCount;
  const missing = Math.max(0, count - filled);

  const setSlot = (i: number, s: SlotState | null) =>
    setSlots((prev) => {
      const next = { ...prev };
      if (s) next[i] = s;
      else delete next[i];
      return next;
    });

  /** Upload one file into a slot: replaces the photo there, or adds a new one. */
  async function uploadInto(slot: number, file: File, replaceId?: string): Promise<boolean> {
    if (!ACCEPTED.includes(file.type)) {
      setSlot(slot, { kind: "failed", text: "That file type isn’t supported — use JPG, PNG or WebP." });
      return false;
    }
    setSlot(slot, { kind: "uploading" });
    let url = "";
    try {
      url = await uploadPhoto(file);
    } catch {
      url = "";
    }
    /* "" means the upload was refused — the reason is shown by the editor shell.
       Nothing already uploaded is touched. */
    if (!url) {
      setSlot(slot, { kind: "failed", text: "That one didn’t upload. Try again, or pick another." });
      return false;
    }
    const cur = latest.current;
    if (replaceId && cur.photos.some((p) => p.id === replaceId)) {
      commit({
        ...cur,
        photos: cur.photos.map((p) => (p.id === replaceId ? { ...p, url, focusX: 50, focusY: 50 } : p)),
      });
    } else if (cur.photos.length < MAX_PHOTOS) {
      commit({ ...cur, photos: [...cur.photos, { id: newPhotoId(), url, caption: "", focusX: 50, focusY: 50 }] });
    }
    setSlot(slot, null);
    return true;
  }

  async function addMany(files: File[]) {
    setNotice(null);
    /* Fill the booth up to the chosen count, no further. */
    const room = Math.max(0, Math.min(count, MAX_PHOTOS) - latest.current.photos.length);
    const take = files.slice(0, room);
    if (files.length > take.length) {
      setNotice(`The booth takes ${count}, so ${files.length - take.length === 1 ? "one photo was" : `${files.length - take.length} photos were`} left out.`);
    }
    /* One at a time, in the order chosen — so the strip keeps that order. */
    let slot = latest.current.photos.length;
    const failed: string[] = [];
    for (const f of take) {
      if (!(await uploadInto(slot, f))) failed.push(f.name);
      slot = latest.current.photos.length;
    }
    /* A failure's slot is reused by the next file, so say it here instead —
       by name, so they know which one to try again. */
    if (failed.length) {
      setSlots({});
      setNotice(
        `${failed.length === 1 ? `“${failed[0]}” didn’t upload` : `${failed.length} photos didn’t upload (${failed.join(", ")})`} — the rest are in. Add ${failed.length === 1 ? "it" : "them"} again, or pick another.`
      );
    }
  }

  const move = (from: number, to: number) => {
    const cur = latest.current;
    if (to < 0 || to >= cur.photos.length) return;
    const photos = [...cur.photos];
    const [p] = photos.splice(from, 1);
    photos.splice(to, 0, p);
    commit({ ...cur, photos });
  };

  const remove = (id: string) => {
    const cur = latest.current;
    commit({ ...cur, photos: cur.photos.filter((p) => p.id !== id) });
    setSlots({});
  };

  const setFocus = (id: string, focusX: number, focusY: number) => {
    const cur = latest.current;
    commit({
      ...cur,
      photos: cur.photos.map((p) => (p.id === id ? { ...p, focusX: Math.round(focusX), focusY: Math.round(focusY) } : p)),
    });
  };

  const slotCount = Math.max(count, value.photos.length);

  return (
    <div className="flex flex-col gap-4">
      <Note>Four or five photographs, in the order they’ll be taken. Tap a photo to choose what it centres on.</Note>

      <div className="flex flex-wrap items-center gap-2">
        <span style={stamp}>Poses</span>
        {([4, 5] as const).map((c) => (
          <Chip key={c} on={count === c} onClick={() => commit({ ...latest.current, photoCount: c })}>
            {c} photos
          </Chip>
        ))}
        <button
          type="button"
          onClick={() => multiRef.current?.click()}
          disabled={value.photos.length >= count}
          className="ml-auto cursor-pointer rounded-full px-4 text-[13px] disabled:cursor-default disabled:opacity-40"
          style={{ minHeight: 40, background: ACCENT, color: "#fff", border: "none" }}
        >
          + Add photos
        </button>
        <input
          ref={multiRef}
          type="file"
          multiple
          accept={ACCEPT_ATTR}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (multiRef.current) multiRef.current.value = "";
            if (files.length) void addMany(files);
          }}
        />
      </div>

      {notice && (
        <p role="alert" className="m-0 text-[12.5px]" style={{ color: "#a3402a", overflowWrap: "anywhere" }}>
          {notice}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: slotCount }, (_, i) => {
          const photo = value.photos[i];
          const state = slots[i];
          const setAside = i >= count;
          return (
            <PhotoSlot
              key={photo?.id ?? `empty-${i}`}
              index={i}
              photo={photo}
              state={state}
              setAside={setAside}
              finishFilter={filterCss(FINISHES[value.finish])}
              isFirst={i === 0}
              isLast={i === value.photos.length - 1}
              canAdd={!photo && i === value.photos.length}
              onFile={(f) => void uploadInto(i, f, photo?.id)}
              onRemove={() => photo && remove(photo.id)}
              onMove={(d) => move(i, i + d)}
              onFocus={(x, y) => photo && setFocus(photo.id, x, y)}
            />
          );
        })}
      </div>

      {missing > 0 ? (
        <p role="status" className="m-0 rounded-lg px-3 py-2.5 text-[13px]" style={{ background: "rgba(120,61,70,.08)", color: ACCENT }}>
          Add {missing} more {missing === 1 ? "photo" : "photos"} — the booth takes {count}. You can save before then; the
          strip simply prints with what’s there.
        </p>
      ) : (
        <p className="m-0 text-[12.5px]" style={{ color: "#4a6b3a" }}>All {count} loaded. Use the arrows to change the order.</p>
      )}
    </div>
  );
}

function PhotoSlot({
  index,
  photo,
  state,
  setAside,
  finishFilter,
  isFirst,
  isLast,
  canAdd,
  onFile,
  onRemove,
  onMove,
  onFocus,
}: {
  index: number;
  photo: BoothPhoto | undefined;
  state: SlotState | undefined;
  setAside: boolean;
  finishFilter: string;
  isFirst: boolean;
  isLast: boolean;
  canAdd: boolean;
  onFile: (f: File) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
  onFocus: (x: number, y: number) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const uploading = state?.kind === "uploading";
  const label = `Photo ${String(index + 1).padStart(2, "0")}`;

  return (
    <div className="flex min-w-0 flex-col gap-1.5" style={{ opacity: setAside ? 0.6 : 1 }}>
      <span style={{ ...stamp, fontSize: 8.5 }}>{setAside ? "Set aside" : label}</span>
      <div
        className="relative overflow-hidden rounded-lg"
        style={{ aspectRatio: "5 / 4", background: "rgba(48,41,35,.06)", border: `1px ${photo ? "solid" : "dashed"} ${EDGE}` }}
      >
        {photo ? (
          <button
            type="button"
            aria-label={`${label}: tap to set where the crop centres`}
            className="absolute inset-0 cursor-crosshair border-0 p-0"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              onFocus(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photo preview */}
            <img
              src={photo.url}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full"
              style={{ objectFit: "cover", objectPosition: `${photo.focusX}% ${photo.focusY}%`, filter: finishFilter }}
            />
            <span
              aria-hidden
              className="absolute rounded-full"
              style={{
                left: `${photo.focusX}%`,
                top: `${photo.focusY}%`,
                width: 14,
                height: 14,
                transform: "translate(-50%,-50%)",
                border: "2px solid #fff",
                boxShadow: "0 0 0 1px rgba(0,0,0,.35)",
              }}
            />
          </button>
        ) : canAdd ? (
          <button
            type="button"
            onClick={() => ref.current?.click()}
            disabled={uploading}
            className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 border-0 bg-transparent"
            style={{ color: MUTED }}
          >
            <span style={{ fontSize: 22, lineHeight: 1 }}>＋</span>
            <span className="text-[12px]">Add photo</span>
          </button>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[11.5px]" style={{ color: "#b3a493" }}>
            empty
          </span>
        )}

        {uploading && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5" style={{ background: "rgba(30,29,27,.62)", color: BOOTH.cream }}>
            <span className="h-5 w-5 animate-spin rounded-full" style={{ border: "2px solid rgba(234,224,210,.3)", borderTopColor: BOOTH.glow }} />
            <span style={{ ...stamp, color: BOOTH.cream, fontSize: 8.5 }}>Developing…</span>
          </span>
        )}
      </div>

      {state?.kind === "failed" && (
        <span role="alert" className="text-[11.5px] leading-snug" style={{ color: "#a3402a" }}>{state.text}</span>
      )}

      {photo && (
        <>
          <div className="flex flex-wrap gap-1">
            <SmallBtn onClick={() => ref.current?.click()} disabled={uploading}>Replace</SmallBtn>
            <SmallBtn onClick={onRemove} disabled={uploading}>Remove</SmallBtn>
            <SmallBtn onClick={() => onMove(-1)} disabled={isFirst || uploading} label="Move earlier">←</SmallBtn>
            <SmallBtn onClick={() => onMove(1)} disabled={isLast || uploading} label="Move later">→</SmallBtn>
          </div>
          <label className="flex items-center gap-2">
            <span style={{ ...stamp, fontSize: 8 }}>↔</span>
            <input type="range" min={0} max={100} value={photo.focusX} aria-label={`${label} horizontal crop`}
              onChange={(e) => onFocus(Number(e.target.value), photo.focusY)} className="w-full" style={{ accentColor: ACCENT }} />
          </label>
          <label className="flex items-center gap-2">
            <span style={{ ...stamp, fontSize: 8 }}>↕</span>
            <input type="range" min={0} max={100} value={photo.focusY} aria-label={`${label} vertical crop`}
              onChange={(e) => onFocus(photo.focusX, Number(e.target.value))} className="w-full" style={{ accentColor: ACCENT }} />
          </label>
        </>
      )}

      <input
        ref={ref}
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (ref.current) ref.current.value = "";
          if (f) onFile(f);
        }}
      />
    </div>
  );
}

/* ---------- small pieces ---------- */

function Note({ children }: { children: ReactNode }) {
  return <p className="m-0" style={{ fontSize: 13.5, lineHeight: 1.6, color: "#7a6656" }}>{children}</p>;
}

function Field({ label, children, grow = false }: { label: string; children: ReactNode; grow?: boolean }) {
  return (
    <label className={`block ${grow ? "min-w-0 flex-1" : ""}`}>
      <span className="mb-1.5 block" style={stamp}>{label}</span>
      {children}
    </label>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="cursor-pointer rounded-full px-3.5 text-[12.5px]"
      style={{
        minHeight: 40,
        background: on ? ACCENT : "#fffefb",
        color: on ? "#fff" : INK,
        border: `1px solid ${on ? ACCENT : EDGE}`,
      }}
    >
      {children}
    </button>
  );
}

function SmallBtn({ children, onClick, disabled, label }: { children: ReactNode; onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="cursor-pointer rounded-md px-2.5 text-[12px] disabled:cursor-default disabled:opacity-35"
      style={{ minHeight: 40, minWidth: 40, background: "transparent", border: `1px solid ${EDGE}`, color: ACCENT }}
    >
      {children}
    </button>
  );
}
