"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { caveat } from "@/app/letterFonts";
import { Grain } from "@/lib/engines/scene/ambient";
import { BoothFacade, Camera, DevelopingPrint } from "./booth";
import { renderStripImage } from "./exportStrip";
import { stripLayoutFor } from "./layout";
import { Strip } from "./parts";
import { stripPhotos, type LittlePhotoboothContent } from "./schema";
import { useBoothSound } from "./sound";
import { BOOTH, FINISHES, HAND, MONO, SANS, SERIF, STRIPS } from "./theme";

/**
 * The Little Photobooth — what the recipient gets.
 *
 * Not a photo strip on a page: a booth they step into. The entrance, the curtain,
 * a countdown, the flash, and then each photograph develops on its own before the
 * whole strip is handed over with a note attached. Every beat can be tapped
 * through, nothing waits on sound, and reduced motion keeps the whole story with
 * the theatre taken out.
 */

type Scene = "entrance" | "curtain" | "booth" | "strip";
type Phase = "ready" | "count" | "flash" | "develop" | "developed";

const COUNT_WORDS: Record<number, string> = { 3: "Look at the lens", 2: "Closer…", 1: "Hold it" };
const COUNT_TILT: Record<number, number> = { 3: -5, 2: 4, 1: -2 };

export function LittlePhotoboothView({
  content,
  embedded = false,
}: {
  content: LittlePhotoboothContent;
  embedded?: boolean;
}) {
  const reduced = Boolean(useReducedMotion());
  const photos = stripPhotos(content);
  const n = photos.length;
  const finish = FINISHES[content.finish] ?? FINISHES["warm-vintage"];
  const paper = STRIPS[content.stripStyle] ?? STRIPS["warm-cream"];
  const { layout } = stripLayoutFor(content, Math.max(1, n));
  const aspect = layout.photos[0].w / layout.photos[0].h;

  const [scene, setScene] = useState<Scene>("entrance");
  const [phase, setPhase] = useState<Phase>("ready");
  const [shot, setShot] = useState(0);
  const [count, setCount] = useState(3);
  const [revealed, setRevealed] = useState(0);
  const [soundOn, setSoundOn] = useState(content.soundEnabled);
  const play = useBoothSound(soundOn);
  const rootRef = useRef<HTMLDivElement>(null);

  /* ---------------- the sequence ---------------- */

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (scene === "curtain") {
      t = setTimeout(() => setScene("booth"), reduced ? 200 : 1150);
    } else if (scene === "booth") {
      if (phase === "ready") t = setTimeout(() => setPhase("count"), reduced ? 700 : 1700);
      else if (phase === "count") {
        play("pip");
        t = setTimeout(() => {
          if (count > 1) setCount((c) => c - 1);
          else setPhase("flash");
        }, reduced ? 380 : 780);
      } else if (phase === "flash") {
        play("shutter");
        t = setTimeout(() => setPhase("develop"), reduced ? 120 : 320);
      } else if (phase === "develop") {
        play("print");
        t = setTimeout(() => setPhase("developed"), reduced ? 300 : 3400);
      }
    } else if (scene === "strip" && revealed < Math.max(1, n)) {
      t = setTimeout(() => setRevealed((r) => r + 1), reduced ? 60 : revealed === 0 ? 500 : 380);
    }
    return () => clearTimeout(t);
  }, [scene, phase, count, revealed, n, reduced, play]);

  const enter = () => {
    play("curtain");
    if (n === 0) {
      setRevealed(0);
      setScene("strip");
      return;
    }
    setShot(0);
    setCount(3);
    setPhase("ready");
    setScene("curtain");
  };

  const next = () => {
    if (shot < n - 1) {
      setShot((s) => s + 1);
      setCount(3);
      setPhase("count");
    } else {
      setRevealed(0);
      setScene("strip");
    }
  };

  /** Tap anywhere in the booth: hurry the current beat along. */
  const hurry = () => {
    if (scene !== "booth") return;
    if (phase === "ready") setPhase("count");
    else if (phase === "count" || phase === "flash" || phase === "develop") setPhase("developed");
  };

  const skipToStrip = () => {
    setRevealed(Math.max(1, n));
    setScene("strip");
  };

  const replay = () => {
    setRevealed(0);
    enter();
  };

  const stripDone = scene === "strip" && revealed >= Math.max(1, n);
  /* The booth advertises what will actually develop, not what was planned. */
  const poses = n > 0 ? n : content.photoCount;
  const current = photos[shot];

  return (
    <div
      ref={rootRef}
      className={`${caveat.variable} relative flex w-full flex-col overflow-x-hidden`}
      style={{
        minHeight: embedded ? "100%" : "100dvh",
        background: `radial-gradient(ellipse 80% 60% at 50% 30%, #3b302a 0%, ${BOOTH.espresso} 45%, ${BOOTH.film} 100%)`,
        color: BOOTH.cream,
        fontFamily: SANS,
      }}
    >
      <Grain opacity={0.09} blend="overlay" />

      <AnimatePresence mode="wait" initial={false}>
        {scene === "entrance" && (
          <motion.section
            key="entrance"
            className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 text-center"
            style={{ paddingTop: embedded ? 28 : 84, paddingBottom: 36 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.25, transition: { duration: 0.45, ease: [0.5, 0, 0.75, 0] } }}
          >
            <BoothFacade poses={poses} reduced={reduced} />

            <p className="m-0 mt-7" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".28em", color: BOOTH.taupe }}>
              ONE STRIP · {poses} POSES · DEVELOPED FOR YOU
            </p>
            <h1
              className="m-0 mt-3 max-w-[22ch]"
              style={{ fontFamily: SERIF, fontWeight: 400, fontSize: "clamp(25px, 6.6vw, 40px)", lineHeight: 1.12, color: BOOTH.ivory, textWrap: "balance" }}
            >
              Some memories deserve their own little booth.
            </h1>

            {n > 0 || embedded ? (
              <>
                <p className="m-0 mt-3 max-w-[34ch]" style={{ fontSize: 15, lineHeight: 1.55, color: "rgba(234,224,210,.74)" }}>
                  {n > 0 ? "Step inside. We’ve saved something for you." : "Add photographs and they’ll develop in here."}
                </p>
                <button
                  type="button"
                  onClick={enter}
                  className="mt-7 cursor-pointer rounded-full px-8 transition-transform active:scale-[.98]"
                  style={{
                    minHeight: 50,
                    background: BOOTH.glow,
                    color: BOOTH.espresso,
                    border: "none",
                    fontFamily: MONO,
                    fontSize: 12.5,
                    letterSpacing: ".22em",
                    boxShadow: `0 0 0 1px rgba(0,0,0,.2), 0 10px 30px -8px ${BOOTH.glowSoft}`,
                  }}
                >
                  ENTER THE BOOTH
                </button>
                <div className="mt-3">
                  <SoundToggle on={soundOn} onToggle={() => setSoundOn((v) => !v)} />
                </div>
              </>
            ) : (
              <>
                <p className="m-0 mt-3 max-w-[34ch]" style={{ fontSize: 15, lineHeight: 1.55, color: "rgba(234,224,210,.74)" }}>
                  This booth is still being loaded with film. Check back soon.
                </p>
                <Link
                  href="/"
                  className="mt-7 inline-flex items-center rounded-full px-7 no-underline"
                  style={{ minHeight: 46, border: `1px solid rgba(234,224,210,.3)`, color: BOOTH.cream, fontSize: 14 }}
                >
                  Visit Kindloop
                </Link>
              </>
            )}
          </motion.section>
        )}

        {(scene === "curtain" || scene === "booth") && (
          <motion.section
            key="booth"
            className="relative z-10 flex flex-1 flex-col items-center px-5 text-center"
            style={{ paddingTop: embedded ? 24 : 80, paddingBottom: 28 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0.15 : 0.4 } }}
            onClick={hurry}
          >
            {/* booth walls */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(0,0,0,.45), transparent 18%, transparent 82%, rgba(0,0,0,.45)), radial-gradient(ellipse 60% 40% at 50% 18%, rgba(242,200,134,.14), transparent 70%)",
              }}
            />

            <Camera flashing={phase === "flash"} live={phase === "count" || phase === "flash"} />

            <p
              aria-live="polite"
              className="m-0 mt-3"
              style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: ".26em", color: BOOTH.taupe, minHeight: 16 }}
            >
              {phase === "ready" ? "SMILE WHEN YOU’RE READY" : `PHOTO ${pad(shot + 1)} OF ${pad(n)}`}
            </p>

            <div className="relative mt-3 flex w-full flex-1 flex-col items-center justify-start" style={{ minHeight: "min(300px, calc(100dvh - 400px))" }}>
              <AnimatePresence mode="wait" initial={false}>
                {phase === "ready" && (
                  <motion.p
                    key="ready"
                    className="m-0 mt-10 max-w-[18ch]"
                    initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: reduced ? 0.15 : 0.5, delay: reduced ? 0 : 0.4 } }}
                    /* Its own quick exit — otherwise the entrance delay applies
                       here too, and the "3" counts down unseen behind it. */
                    exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    style={{ fontFamily: SERIF, fontSize: "clamp(26px, 7vw, 40px)", lineHeight: 1.15, color: BOOTH.ivory }}
                  >
                    Okay, ready? This one’s for you.
                  </motion.p>
                )}

                {(phase === "count" || phase === "flash") && (
                  <motion.div key={`count-${shot}`} className="mt-4 flex flex-col items-center" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={phase === "flash" ? "flash" : count}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.7, rotate: COUNT_TILT[count] ?? 0 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                        transition={{ duration: reduced ? 0.1 : 0.32, ease: [0.2, 0.9, 0.3, 1.2] }}
                        style={{
                          fontFamily: SERIF,
                          fontWeight: 500,
                          fontSize: phase === "flash" ? "clamp(44px, 13vw, 76px)" : "clamp(110px, 34vw, 170px)",
                          lineHeight: 1,
                          color: BOOTH.ivory,
                          textShadow: "0 6px 40px rgba(242,200,134,.35)",
                          letterSpacing: phase === "flash" ? ".08em" : 0,
                        }}
                      >
                        {phase === "flash" ? "FLASH!" : count}
                      </motion.span>
                    </AnimatePresence>
                    <span className="mt-3" style={{ fontFamily: HAND, fontSize: 24, color: BOOTH.rose, minHeight: 28 }}>
                      {phase === "count" ? COUNT_WORDS[count] : ""}
                    </span>
                  </motion.div>
                )}

                {(phase === "develop" || phase === "developed") && current && (
                  <motion.div
                    key={`print-${current.id}`}
                    className="flex w-full flex-col items-center"
                    exit={{ opacity: 0, y: reduced ? 0 : 14, transition: { duration: reduced ? 0.1 : 0.3 } }}
                  >
                    <DevelopingPrint
                      photo={current}
                      index={shot}
                      finish={finish}
                      paper={paper}
                      aspect={aspect}
                      developed={phase === "developed"}
                      reduced={reduced}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative mt-4 flex flex-col items-center justify-start gap-1">
              {phase === "developed" ? (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: reduced ? 0 : 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  className="cursor-pointer rounded-full px-7"
                  style={{
                    minHeight: 48,
                    background: BOOTH.glow,
                    color: BOOTH.espresso,
                    border: "none",
                    fontFamily: MONO,
                    fontSize: 12,
                    letterSpacing: ".2em",
                  }}
                >
                  {shot < n - 1 ? "NEXT PHOTO →" : "SEE YOUR STRIP →"}
                </motion.button>
              ) : (
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".22em", color: "rgba(234,224,210,.42)", minHeight: 48, display: "flex", alignItems: "center" }}>
                  {phase === "develop" ? "DEVELOPING… TAP TO HURRY IT" : "TAP TO SKIP AHEAD"}
                </span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    skipToStrip();
                  }}
                  className="cursor-pointer border-0 bg-transparent px-3 underline-offset-4 hover:underline"
                  style={{ minHeight: 40, color: "rgba(234,224,210,.6)", fontSize: 13 }}
                >
                  Skip to the strip
                </button>
                <SoundToggle on={soundOn} onToggle={() => setSoundOn((v) => !v)} />
              </div>
            </div>

            {/* the flash itself */}
            <AnimatePresence>
              {phase === "flash" && (
                <motion.span
                  key={`flash-${shot}`}
                  aria-hidden
                  className={`pointer-events-none ${embedded ? "absolute" : "fixed"} inset-0 z-40`}
                  style={{ background: "#fffaf0" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: reduced ? 0.25 : [0, 0.86, 0.5] }}
                  exit={{ opacity: 0, transition: { duration: reduced ? 0.15 : 0.5 } }}
                  transition={{ duration: reduced ? 0.12 : 0.28, times: reduced ? undefined : [0, 0.25, 1] }}
                />
              )}
            </AnimatePresence>

            {/* the curtain parting */}
            {scene === "curtain" && !reduced && <PartingCurtain embedded={embedded} />}
          </motion.section>
        )}

        {scene === "strip" && (
          <motion.section
            key="strip"
            className="relative z-10 flex flex-1 flex-col items-center px-5 pb-16 text-center"
            style={{ paddingTop: embedded ? 28 : 84 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.5 }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[8%] -translate-x-1/2"
              style={{ width: "min(640px, 120vw)", height: 640, background: "radial-gradient(circle, rgba(242,200,134,.16), transparent 62%)" }}
            />
            <p className="relative m-0" style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: ".28em", color: BOOTH.taupe }}>
              {n > 0 ? "YOUR STRIP IS READY" : "YOUR STRIP WILL PRINT HERE"}
            </p>

            <StripStage content={content} revealed={revealed} reduced={reduced} placeholders={n === 0} />

            {stripDone && (
              <Ending
                content={content}
                embedded={embedded}
                reduced={reduced}
                rootRef={rootRef}
                hasPhotos={n > 0}
                onReplay={replay}
                sound={<SoundToggle on={soundOn} onToggle={() => setSoundOn((v) => !v)} />}
              />
            )}
          </motion.section>
        )}
      </AnimatePresence>

    </div>
  );
}

function pad(v: number) {
  return String(v).padStart(2, "0");
}

/* ------------------------------------------------------------------ */

/** Fixed to the screen for the recipient; kept inside the frame in the editor's preview. */
function PartingCurtain({ embedded }: { embedded: boolean }) {
  const half = (side: "left" | "right") => (
    <motion.span
      aria-hidden
      className={`pointer-events-none ${embedded ? "absolute" : "fixed"} inset-y-0 z-30`}
      style={{
        [side]: 0,
        width: "51%",
        background: `repeating-linear-gradient(90deg, ${BOOTH.burgundyDeep} 0px, #6a313a 14px, ${BOOTH.burgundy} 26px, #5c2a32 38px, ${BOOTH.burgundyDeep} 50px)`,
        boxShadow: side === "left" ? "inset -30px 0 40px rgba(0,0,0,.5)" : "inset 30px 0 40px rgba(0,0,0,.5)",
        transformOrigin: side === "left" ? "left center" : "right center",
      }}
      initial={{ scaleX: 1 }}
      animate={{ scaleX: 0.08 }}
      transition={{ duration: 0.95, ease: [0.55, 0, 0.25, 1], delay: 0.15 }}
    />
  );
  return (
    <>
      {half("left")}
      {half("right")}
    </>
  );
}

function StripStage({
  content,
  revealed,
  reduced,
  placeholders,
}: {
  content: LittlePhotoboothContent;
  revealed: number;
  reduced: boolean;
  placeholders: boolean;
}) {
  const vertical = content.orientation === "vertical";
  const { layout } = stripLayoutFor(content, placeholders ? content.photoCount : Math.max(1, stripPhotos(content).length));
  const ratio = layout.width / layout.height;

  return (
    <motion.div
      className="relative mt-6 w-full"
      initial={reduced ? false : { y: 26, opacity: 0, rotate: 0 }}
      animate={{ y: 0, opacity: 1, rotate: vertical ? -1.6 : -0.8 }}
      transition={{ duration: reduced ? 0.1 : 0.8, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {vertical ? (
        <div className="mx-auto" style={{ width: "min(300px, 74vw)" }}>
          <Strip content={content} revealed={revealed} reduced={reduced} placeholders={placeholders} />
        </div>
      ) : (
        /* A landscape strip keeps its proportions; on a narrow screen it sits in
           a tray you can slide along rather than shrinking past readable. */
        <div className="mx-auto w-full max-w-[1000px] overflow-x-auto pb-3" style={{ scrollbarWidth: "thin" }}>
          <div className="mx-auto" style={{ width: `max(100%, calc(min(44dvh, 320px) * ${ratio}))`, minWidth: 0, maxWidth: `calc(min(60dvh, 440px) * ${ratio})` }}>
            <Strip content={content} revealed={revealed} reduced={reduced} placeholders={placeholders} />
          </div>
        </div>
      )}
      {!vertical && (
        <p className="m-0 mt-1 sm:hidden" style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: ".22em", color: "rgba(234,224,210,.45)" }}>
          SLIDE ALONG THE STRIP →
        </p>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* The ending: the note, and what they can do with the strip           */
/* ------------------------------------------------------------------ */

type Status = { tone: "info" | "error"; text: string } | null;

function Ending({
  content,
  embedded,
  reduced,
  rootRef,
  hasPhotos,
  onReplay,
  sound,
}: {
  content: LittlePhotoboothContent;
  embedded: boolean;
  reduced: boolean;
  rootRef: React.RefObject<HTMLDivElement | null>;
  hasPhotos: boolean;
  onReplay: () => void;
  sound: React.ReactNode;
}) {
  const message = content.message.trim();
  const key = useMemo(() => JSON.stringify(content), [content]);
  const [image, setImage] = useState<{ key: string; file: File } | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const fileName = useMemo(() => {
    const base = (content.footerTitle || content.names || "photo strip")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `kindloop-${base || "photo-strip"}`;
  }, [content.footerTitle, content.names]);

  const build = useCallback(async () => {
    const root = rootRef.current;
    if (!root) throw new Error("The strip isn't ready yet.");
    const { blob, missing } = await renderStripImage(content, root, 2);
    const file = new File([blob], `${fileName}.${blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg"}`, { type: blob.type });
    if (missing) setStatus({ tone: "error", text: `${missing === 1 ? "One photo" : `${missing} photos`} couldn't be loaded, so ${missing === 1 ? "its frame is" : "their frames are"} blank in the image.` });
    setImage({ key, file });
    return file;
  }, [content, fileName, key, rootRef]);

  /* Draw the image ahead of time, so tapping "Save" can hand it to the share
     sheet straight away — iOS only allows that within the tap itself. */
  useEffect(() => {
    if (!hasPhotos) return;
    const t = setTimeout(() => {
      build().catch(() => {});
    }, 500);
    return () => clearTimeout(t);
  }, [build, hasPhotos]);

  const ready = image && image.key === key ? image.file : null;

  const getFile = async () => {
    if (ready) return ready;
    setBusy(true);
    setStatus({ tone: "info", text: "Printing your copy…" });
    try {
      const f = await build();
      setStatus(null);
      return f;
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    try {
      const file = await getFile();
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus({ tone: "info", text: "Saved to your downloads." });
    } catch (e) {
      setStatus({ tone: "error", text: e instanceof Error ? e.message : "Couldn't save the strip — try again." });
    }
  };

  const canShareFiles =
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    ready !== null &&
    navigator.canShare({ files: [ready] });

  const saveImage = async () => {
    if (!ready) return download();
    try {
      await navigator.share({ files: [ready], title: content.footerTitle || "A little photobooth" });
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") download();
    }
  };

  const shareLink = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "A little photobooth, just for you", url });
        return;
      }
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus({ tone: "info", text: "Link copied — paste it wherever you like." });
    } catch {
      setStatus({ tone: "info", text: url });
    }
  };

  return (
    <motion.div
      className="relative mt-10 flex w-full max-w-[440px] flex-col items-center"
      initial={{ opacity: 0, y: reduced ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.15 : 0.7, delay: reduced ? 0 : 0.5 }}
    >
      {message && (
        <div
          className="relative w-full text-left"
          style={{
            padding: "34px 26px 26px",
            background: `linear-gradient(170deg, ${BOOTH.ivory}, ${BOOTH.cream})`,
            color: BOOTH.espresso,
            transform: "rotate(.8deg)",
            boxShadow: "0 24px 50px -22px rgba(0,0,0,.75)",
          }}
        >
          {/* a piece of tape holding it on */}
          <span
            aria-hidden
            className="absolute left-1/2 top-[-12px] -translate-x-1/2"
            style={{ width: 96, height: 26, background: "rgba(195,142,145,.55)", transform: "translateX(-50%) rotate(-3deg)", boxShadow: "0 1px 2px rgba(0,0,0,.15)" }}
          />
          <p className="m-0" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".26em", color: "#8b7766" }}>
            A LITTLE SOMETHING TO KEEP
          </p>
          <p
            className="m-0 mt-3 whitespace-pre-line"
            style={{ fontFamily: HAND, fontSize: "clamp(23px, 6vw, 28px)", lineHeight: 1.25, color: BOOTH.espresso, overflowWrap: "anywhere" }}
          >
            {message}
          </p>
        </div>
      )}

      <div className={`${message ? "mt-9" : "mt-4"} flex w-full flex-wrap justify-center gap-2.5`}>
        {hasPhotos && (
          <Action primary onClick={download} disabled={busy}>
            {busy ? "Printing…" : "Download the strip"}
          </Action>
        )}
        {hasPhotos && canShareFiles && <Action onClick={saveImage}>Save image</Action>}
        {!embedded && <Action onClick={shareLink}>Share this booth</Action>}
        <Action onClick={onReplay}>Go again ↺</Action>
      </div>
      <div className="mt-3">{sound}</div>

      {status && (
        <p
          role={status.tone === "error" ? "alert" : "status"}
          className="m-0 mt-4 max-w-full"
          style={{ fontSize: 13, lineHeight: 1.5, color: status.tone === "error" ? "#e8a49a" : "rgba(234,224,210,.75)", overflowWrap: "anywhere" }}
        >
          {status.text}
        </p>
      )}
    </motion.div>
  );
}

function Action({
  children,
  onClick,
  primary = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-full px-5 disabled:opacity-60"
      style={{
        minHeight: 46,
        background: primary ? BOOTH.glow : "transparent",
        color: primary ? BOOTH.espresso : BOOTH.cream,
        border: primary ? "none" : "1px solid rgba(234,224,210,.28)",
        fontSize: 14,
        fontWeight: primary ? 500 : 400,
      }}
    >
      {children}
    </button>
  );
}

function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-pressed={on}
      aria-label={on ? "Turn booth sounds off" : "Turn booth sounds on"}
      className="flex cursor-pointer items-center gap-2 rounded-full px-3.5"
      style={{
        minHeight: 40,
        background: "transparent",
        border: "1px solid rgba(234,224,210,.18)",
        color: "rgba(234,224,210,.7)",
        fontFamily: MONO,
        fontSize: 9.5,
        letterSpacing: ".18em",
      }}
    >
      <span aria-hidden style={{ fontSize: 12 }}>{on ? "♪" : "–"}</span>
      {on ? "SOUND ON" : "SOUND OFF"}
    </button>
  );
}
