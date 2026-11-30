"use client";

import { motion } from "framer-motion";
import { GRAIN } from "@/lib/engines/scene/ambient";
import { FinishedPhoto } from "./parts";
import type { BoothPhoto } from "./schema";
import { BOOTH, HAND, MONO, SERIF, type Finish, type StripStyle } from "./theme";

/**
 * The booth itself — the facade outside, the camera inside, and the print that
 * comes out of the slot. Pure drawing: the sequence lives in View.
 */

/* ------------------------------------------------------------------ */
/* Outside: the booth on the street                                    */
/* ------------------------------------------------------------------ */

const VELVET =
  `repeating-linear-gradient(90deg, ${BOOTH.burgundyDeep} 0px, #6a313a 7px, ${BOOTH.burgundy} 12px, #5c2a32 18px, ${BOOTH.burgundyDeep} 24px)`;

export function BoothFacade({ poses, reduced }: { poses: number; reduced: boolean }) {
  return (
    <div className="relative mx-auto" style={{ width: "min(250px, 60vw, 33dvh)", aspectRatio: "250 / 372" }}>
      {/* glow on the pavement */}
      <span
        aria-hidden
        className="absolute"
        style={{
          left: "-30%",
          right: "-30%",
          bottom: "-9%",
          height: "22%",
          background: `radial-gradient(ellipse at 50% 50%, ${BOOTH.glowSoft}, transparent 70%)`,
          filter: "blur(6px)",
        }}
      />

      {/* the sign */}
      <motion.div
        initial={reduced ? false : { opacity: 0.35 }}
        animate={{ opacity: [0.35, 1, 0.7, 1] }}
        transition={{ duration: 1.1, times: [0, 0.3, 0.45, 1], delay: 0.2 }}
        className="absolute left-[4%] right-[4%] top-0 flex flex-col items-center justify-center rounded-t-[14px]"
        style={{ height: "15%", background: "#231d19", boxShadow: "inset 0 -3px 0 rgba(0,0,0,.35)" }}
      >
        <Bulbs />
        <span
          style={{
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: "clamp(13px, 4.2vw, 19px)",
            letterSpacing: ".32em",
            paddingLeft: ".32em",
            color: BOOTH.glow,
            textShadow: `0 0 8px ${BOOTH.glow}, 0 0 22px rgba(242,200,134,.55)`,
          }}
        >
          PHOTOBOOTH
        </span>
      </motion.div>

      {/* the cabinet */}
      <div
        className="absolute left-0 right-0 overflow-hidden"
        style={{
          top: "15%",
          bottom: "6%",
          borderRadius: "4px 4px 2px 2px",
          background: `linear-gradient(180deg, ${BOOTH.burgundy} 0%, #6b343d 60%, #57272f 100%)`,
          boxShadow: "0 30px 60px -20px rgba(0,0,0,.7), inset 0 0 0 2px rgba(0,0,0,.18)",
        }}
      >
        <span aria-hidden className="absolute inset-0" style={{ backgroundImage: GRAIN, opacity: 0.14, mixBlendMode: "overlay" }} />

        {/* doorway with the curtain, a little light leaking under it */}
        <div
          className="absolute overflow-hidden"
          style={{ left: "7%", top: "6%", width: "58%", bottom: "6%", borderRadius: 3, background: "#140f0d" }}
        >
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0"
            style={{ height: "18%", background: "linear-gradient(0deg, rgba(242,200,134,.55), transparent)" }}
          />
          <div className="absolute inset-0" style={{ background: VELVET, bottom: "7%", boxShadow: "inset 0 -10px 14px rgba(0,0,0,.45)" }}>
            <span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.25), transparent 30%, transparent 70%, rgba(0,0,0,.3))" }} />
          </div>
          {/* curtain rail */}
          <span aria-hidden className="absolute inset-x-0 top-0" style={{ height: 4, background: "#b99a6a" }} />
        </div>

        {/* the side panel: placard, coin slot, print slot */}
        <div className="absolute flex flex-col items-center" style={{ right: "6%", top: "6%", width: "22%", bottom: "6%", gap: "6%" }}>
          <div
            className="flex w-full flex-col items-center justify-center rounded-[3px] py-[10%]"
            style={{ background: BOOTH.cream, boxShadow: "inset 0 0 0 1px rgba(48,41,35,.25)" }}
          >
            <span style={{ fontFamily: SERIF, fontSize: "clamp(12px, 3.6vw, 17px)", lineHeight: 1, color: BOOTH.espresso }}>{poses}</span>
            <span style={{ fontFamily: MONO, fontSize: "clamp(5.5px, 1.5vw, 7px)", letterSpacing: ".18em", color: BOOTH.espresso, marginTop: 2 }}>
              POSES
            </span>
          </div>
          <span aria-hidden className="rounded-full" style={{ width: "34%", aspectRatio: "1 / 2.2", background: "#2a1f1b", boxShadow: "inset 0 0 0 2px #b99a6a" }} />
          <div className="mt-auto flex w-full flex-col items-center">
            <span aria-hidden style={{ width: "100%", height: 5, borderRadius: 2, background: "#140f0d" }} />
            {/* a strip waiting in the tray */}
            <span
              aria-hidden
              className="flex flex-col"
              style={{ width: "56%", padding: "5% 6%", gap: 2, background: BOOTH.ivory, transform: "rotate(-3deg)", marginTop: -2 }}
            >
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ height: 9, background: "#6b5a4a", opacity: 0.85 }} />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* plinth */}
      <span aria-hidden className="absolute inset-x-[-3%] bottom-0" style={{ height: "6.5%", background: "#1a1512", borderRadius: 2 }} />
    </div>
  );
}

function Bulbs() {
  return (
    <span aria-hidden className="absolute inset-x-[6%] top-[10%] flex justify-between">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="rounded-full"
          style={{ width: 3.5, height: 3.5, background: BOOTH.glow, boxShadow: `0 0 6px ${BOOTH.glow}` }}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Inside: the camera                                                  */
/* ------------------------------------------------------------------ */

export function Camera({ flashing, live }: { flashing: boolean; live: boolean }) {
  return (
    <div className="relative mx-auto flex flex-col items-center" style={{ width: "min(210px, 52vw, max(130px, 21dvh))" }}>
      {/* flash diffuser */}
      <div
        className="w-[62%] rounded-[6px]"
        style={{
          height: 18,
          background: flashing ? "#fffdf6" : "linear-gradient(180deg, #d9cfbf, #b7aa96)",
          boxShadow: flashing ? "0 0 40px 14px rgba(255,250,236,.9)" : "inset 0 -2px 0 rgba(0,0,0,.2)",
          transition: "background .08s, box-shadow .2s",
        }}
      />
      {/* housing */}
      <div
        className="relative mt-2 flex w-full items-center justify-center rounded-[18px]"
        style={{
          aspectRatio: "210 / 120",
          background: "linear-gradient(180deg, #3a322c, #241e1a)",
          boxShadow: "0 16px 30px -12px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.06)",
        }}
      >
        {/* lens */}
        <div
          className="relative rounded-full"
          style={{
            width: "46%",
            aspectRatio: "1",
            background: "radial-gradient(circle at 50% 50%, #0c0b0b 0 38%, #2c2723 39% 46%, #57504a 47% 52%, #2a2521 53% 100%)",
            boxShadow: "0 0 0 3px #1a1613, 0 0 0 5px #6c6258",
          }}
        >
          <span
            aria-hidden
            className="absolute rounded-full"
            style={{ left: "30%", top: "26%", width: "18%", height: "12%", background: "rgba(255,255,255,.32)", filter: "blur(1px)", transform: "rotate(-28deg)" }}
          />
          <span aria-hidden className="absolute rounded-full" style={{ left: "56%", top: "58%", width: "7%", height: "7%", background: "rgba(195,142,145,.45)" }} />
        </div>
        {/* tally light */}
        <span
          aria-hidden
          className="absolute rounded-full"
          style={{
            right: "9%",
            top: "16%",
            width: 8,
            height: 8,
            background: live ? "#e0574a" : "#5a2a26",
            boxShadow: live ? "0 0 10px #e0574a" : "none",
            transition: "background .3s, box-shadow .3s",
          }}
        />
        <span
          className="absolute"
          style={{ left: "9%", bottom: "12%", fontFamily: MONO, fontSize: 8, letterSpacing: ".22em", color: "rgba(234,224,210,.5)" }}
        >
          LOOK HERE
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The print, coming out of the slot and developing                    */
/* ------------------------------------------------------------------ */

/**
 * One photograph, printed and developing. Mounted fresh per photo (keyed by id),
 * so each one has its own moment. `developed` snaps the chemistry to the end —
 * that is what tapping does.
 */
export function DevelopingPrint({
  photo,
  index,
  finish,
  paper,
  aspect,
  developed,
  reduced,
}: {
  photo: BoothPhoto;
  index: number;
  finish: Finish;
  paper: StripStyle;
  aspect: number;
  developed: boolean;
  reduced: boolean;
}) {
  const develop = reduced || developed;
  return (
    /* Sized from the screen's height as well as its width, so on a phone the
       print, its caption and the button under it all fit without scrolling. */
    <div
      className="relative mx-auto"
      style={{
        width:
          aspect >= 1
            ? "min(320px, 80vw, max(200px, calc(100dvh - 430px)))"
            : "min(250px, 64vw, max(160px, calc((100dvh - 430px) * .72)))",
      }}
    >
      {/* the slot it comes out of */}
      <span aria-hidden className="absolute inset-x-[-6%] top-[-6px] z-10 rounded-full" style={{ height: 7, background: "#0d0a09", boxShadow: "0 2px 0 rgba(255,255,255,.05)" }} />
      <div className="overflow-hidden pt-[2px]">
        <motion.div
          initial={reduced ? { y: 0, opacity: 0 } : { y: "-102%" }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: reduced ? 0.25 : 1.05, ease: [0.3, 0.6, 0.2, 1] }}
          className="relative"
          style={{
            padding: "6% 6% 0",
            background: `linear-gradient(170deg, ${paper.paper}, ${paper.paperEdge})`,
            boxShadow: "0 22px 40px -16px rgba(0,0,0,.75)",
          }}
        >
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${aspect}`, boxShadow: `0 0 0 1px ${paper.frame}` }}>
            {develop ? (
              /* Developed — or tapped to finish. Swapping the element is what
                 makes a tap interrupt the chemistry immediately. */
              <FinishedPhoto photo={photo} finish={finish} alt={photo.caption || `Photograph ${index + 1}`} />
            ) : (
              <>
                <motion.div
                  className="absolute inset-0"
                  initial={{ filter: "brightness(1.9) contrast(0.45) blur(3px)" }}
                  animate={{ filter: "brightness(1) contrast(1) blur(0px)" }}
                  transition={{ duration: 2.6, ease: "easeOut", delay: 0.6 }}
                >
                  <FinishedPhoto photo={photo} finish={finish} alt={photo.caption || `Photograph ${index + 1}`} />
                </motion.div>
                {/* the unexposed sheet, fading as the image comes up */}
                <motion.span
                  aria-hidden
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(160deg, #e9e3d6, #cfc6b6)" }}
                  initial={{ opacity: 0.94 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 2.4, ease: [0.4, 0, 0.6, 1], delay: 0.7 }}
                />
              </>
            )}
          </div>
          <div className="flex items-center justify-center" style={{ minHeight: "clamp(34px, 9vw, 46px)", padding: "2% 0 3%" }}>
            {photo.caption.trim() ? (
              <motion.p
                className="m-0 text-center"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: develop ? 1 : 0 }}
                transition={{ duration: 0.5, delay: develop ? 0.1 : 0 }}
                style={{ fontFamily: HAND, fontSize: "clamp(19px, 5.4vw, 26px)", lineHeight: 1.1, color: paper.inkSoft, overflowWrap: "anywhere" }}
              >
                {photo.caption}
              </motion.p>
            ) : null}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
