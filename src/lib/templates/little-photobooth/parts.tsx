"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import type { CSSProperties } from "react";
import { GRAIN } from "@/lib/engines/scene/ambient";
import { captionSize, scallopPath, stripLayoutFor, type Box } from "./layout";
import { stripPhotos, type BoothPhoto, type LittlePhotoboothContent } from "./schema";
import { FINISHES, HAND, MONO, SERIF, filterCss, type Finish, type StripStyle } from "./theme";

/* ------------------------------------------------------------------ */
/* One photograph, with its finish                                     */
/* ------------------------------------------------------------------ */

/**
 * A photograph as it comes out of the booth: cropped by its focal point (never
 * stretched), run through the chosen finish, with blend layers and grain on top.
 * `isolation` keeps the blend layers mixing with the photo alone, not the page.
 */
export function FinishedPhoto({
  photo,
  finish,
  alt,
  style,
}: {
  photo: Pick<BoothPhoto, "url" | "focusX" | "focusY">;
  finish: Finish;
  alt: string;
  style?: CSSProperties;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ isolation: "isolate", background: "#2a2622", ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- user uploads on arbitrary hosts; next/image would need every host allow-listed */}
      <img
        src={photo.url}
        alt={alt}
        draggable={false}
        className="absolute inset-0 h-full w-full select-none"
        style={{
          objectFit: "cover",
          objectPosition: `${photo.focusX}% ${photo.focusY}%`,
          filter: filterCss(finish),
        }}
      />
      {finish.layers.map((l, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: `rgb(${l.rgb.join(",")})`, opacity: l.opacity, mixBlendMode: l.mode }}
        />
      ))}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: GRAIN, opacity: finish.grain * 1.6, mixBlendMode: "overlay" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 40px rgba(20,16,12,.22)" }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The printed strip                                                   */
/* ------------------------------------------------------------------ */

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
/** Units → container-query width, so type scales with the strip itself. */
const cq = (v: number, width: number) => `${(v / width) * 100}cqw`;

function place(b: Box, W: number, H: number): CSSProperties {
  return { position: "absolute", left: pct(b.x, W), top: pct(b.y, H), width: pct(b.w, W), height: pct(b.h, H) };
}

/**
 * The finished print. Laid out by `layoutStrip`, so it matches the download.
 *
 * `revealed` — how many photographs have been printed so far (the strip assembles
 * one frame at a time at the end of the booth). `placeholders` shows empty frames
 * for slots with no photo, which only the editor's preview wants.
 */
export function Strip({
  content,
  revealed,
  placeholders = false,
  reduced = false,
  label,
}: {
  content: LittlePhotoboothContent;
  revealed?: number;
  placeholders?: boolean;
  reduced?: boolean;
  label?: string;
}) {
  const photos = stripPhotos(content);
  const finish = FINISHES[content.finish] ?? FINISHES["warm-vintage"];
  const slots = placeholders ? content.photoCount : Math.max(1, photos.length);
  const { style, layout } = stripLayoutFor(content, slots);
  const W = layout.width;
  const H = layout.height;
  const shown = revealed ?? slots;

  return (
    <div
      role="img"
      aria-label={label ?? `A photo strip of ${photos.length} photographs`}
      className="relative w-full"
      style={{ aspectRatio: `${W} / ${H}`, containerType: "inline-size" }}
    >
      <Paper style={style} W={W} H={H} />

      {layout.sprockets.map((s, i) => (
        <span
          key={i}
          aria-hidden
          style={{ ...place(s, W, H), borderRadius: "22%", background: "rgba(234,224,210,.82)" }}
        />
      ))}

      {layout.photos.map((box, i) => {
        const photo = photos[i];
        const visible = i < shown;
        return (
          <div key={photo?.id ?? `slot-${i}`}>
            {/* The frame is always there — unexposed paper — and the picture
                develops up out of it, the way a booth print does. */}
            <div
              className="overflow-hidden"
              style={{ ...place(box, W, H), boxShadow: `0 0 0 1px ${style.frame}`, background: photo ? "linear-gradient(160deg, #e9e3d6, #cfc6b6)" : undefined }}
            >
              {photo ? (
                <motion.div
                  className="absolute inset-0"
                  initial={false}
                  animate={
                    visible
                      ? { opacity: 1, filter: "brightness(1) contrast(1) blur(0px)" }
                      : { opacity: 0, filter: "brightness(1.8) contrast(0.5) blur(2px)" }
                  }
                  transition={{ duration: reduced ? 0.15 : 1.6, ease: [0.4, 0, 0.3, 1] }}
                >
                  <FinishedPhoto photo={photo} finish={finish} alt={photo.caption || `Photograph ${i + 1}`} />
                </motion.div>
              ) : (
                <EmptyFrame n={i + 1} style={style} width={W} />
              )}
            </div>
            {box.caption && photo?.caption.trim() && (
              <motion.p
                initial={false}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: reduced ? 0.15 : 0.6, delay: reduced ? 0 : 0.15 }}
                className="m-0 flex items-center justify-center overflow-hidden text-center"
                style={{
                  ...place(box.caption, W, H),
                  fontFamily: HAND,
                  fontSize: cq(captionSize(photo.caption, box.caption, layout.type.caption), W),
                  lineHeight: 1,
                  color: style.inkSoft,
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}
              >
                {photo.caption}
              </motion.p>
            )}
          </div>
        );
      })}

      {layout.footer && (
        <motion.div
          initial={false}
          animate={{ opacity: shown >= slots ? 1 : 0 }}
          transition={{ duration: reduced ? 0.15 : 0.7, delay: reduced ? 0 : 0.2 }}
        >
          {layout.footer.title && (
            <p
              className="m-0 flex items-center justify-center overflow-hidden text-center"
              style={{
                ...place(layout.footer.title, W, H),
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: cq(layout.type.title, W),
                letterSpacing: ".16em",
                textTransform: "uppercase",
                color: style.ink,
                whiteSpace: "nowrap",
              }}
            >
              {content.footerTitle}
            </p>
          )}
          {layout.footer.names && (
            <p
              className="m-0 flex items-center justify-center overflow-hidden text-center"
              style={{
                ...place(layout.footer.names, W, H),
                fontFamily: HAND,
                fontSize: cq(layout.type.names, W),
                color: style.ink,
                whiteSpace: "nowrap",
              }}
            >
              {content.names}
            </p>
          )}
          {layout.footer.date && (
            <p
              className="m-0 flex items-center justify-center overflow-hidden text-center"
              style={{
                ...place(layout.footer.date, W, H),
                fontFamily: MONO,
                fontSize: cq(layout.type.date, W),
                letterSpacing: ".24em",
                textTransform: "uppercase",
                color: style.inkSoft,
                whiteSpace: "nowrap",
              }}
            >
              {content.date}
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}

function Paper({ style, W, H }: { style: StripStyle; W: number; H: number }) {
  /* Unique per strip — the editor shows two at once. Colons break `url(#…)`. */
  const gradientId = `lpb-paper-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const fill = `linear-gradient(170deg, ${style.paper} 0%, ${style.paper} 58%, ${style.paperEdge} 100%)`;
  if (style.scallop) {
    return (
      <>
        <svg
          aria-hidden
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={{ filter: "drop-shadow(0 18px 26px rgba(20,14,10,.34))" }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0" stopColor={style.paper} />
              <stop offset="0.6" stopColor={style.paper} />
              <stop offset="1" stopColor={style.paperEdge} />
            </linearGradient>
          </defs>
          <path d={scallopPath(W, H)} fill={`url(#${gradientId})`} />
        </svg>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: GRAIN,
            opacity: style.fibre,
            mixBlendMode: "multiply",
            clipPath: `path("${scallopPath(W, H)}")`,
          }}
        />
      </>
    );
  }
  return (
    <span
      aria-hidden
      className="absolute inset-0"
      style={{
        background: fill,
        borderRadius: 3,
        boxShadow: "0 18px 34px -10px rgba(20,14,10,.42), 0 2px 4px rgba(20,14,10,.18)",
      }}
    >
      <span
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: GRAIN, opacity: style.fibre, mixBlendMode: style.sprockets ? "screen" : "multiply" }}
      />
    </span>
  );
}

function EmptyFrame({ n, style, width }: { n: number; style: StripStyle; width: number }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: style.sprockets ? "#2b2926" : "rgba(48,41,35,.07)",
        border: `1px dashed ${style.sprockets ? "rgba(234,224,210,.25)" : "rgba(48,41,35,.25)"}`,
      }}
    >
      <span style={{ fontFamily: MONO, fontSize: cq(16, width), letterSpacing: ".2em", color: style.inkSoft }}>
        PHOTO {String(n).padStart(2, "0")}
      </span>
    </div>
  );
}
