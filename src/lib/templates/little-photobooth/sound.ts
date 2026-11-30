"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * The booth's sounds — a curtain, a countdown pip, the shutter, the print motor.
 *
 * Synthesised, like the shared sound engine: no recordings, nothing borrowed, and
 * nothing to download. They are only ever triggered by something the recipient
 * just tapped, so browsers allow them and nobody is startled by sound they did not
 * ask for. If audio is unavailable, every call simply does nothing.
 */

export type BoothSound = "curtain" | "pip" | "shutter" | "print";

type Ctx = AudioContext;

function noiseBuffer(ctx: Ctx, seconds: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  /* A fixed LCG rather than Math.random — the same hiss every time. */
  let s = 1234567;
  for (let i = 0; i < length; i++) {
    s = (s * 1103515245 + 12345) >>> 0;
    data[i] = (s / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function burst(ctx: Ctx, out: AudioNode, at: number, opts: { dur: number; freq: number; q: number; gain: number; type?: BiquadFilterType; sweepTo?: number }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, opts.dur + 0.05);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type ?? "bandpass";
  filter.frequency.setValueAtTime(opts.freq, at);
  if (opts.sweepTo) filter.frequency.exponentialRampToValueAtTime(opts.sweepTo, at + opts.dur);
  filter.Q.value = opts.q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(opts.gain, at + Math.min(0.01, opts.dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + opts.dur);
  src.connect(filter).connect(g).connect(out);
  src.start(at);
  src.stop(at + opts.dur + 0.05);
}

function tone(ctx: Ctx, out: AudioNode, at: number, opts: { freq: number; dur: number; gain: number; type?: OscillatorType; slideTo?: number }) {
  const osc = ctx.createOscillator();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, at);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, at + opts.dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(opts.gain, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + opts.dur);
  osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + opts.dur + 0.02);
}

function play(ctx: Ctx, out: AudioNode, kind: BoothSound) {
  const t = ctx.currentTime + 0.01;
  switch (kind) {
    case "curtain":
      /* heavy fabric drawn along a rail: a slow swish and the rings */
      burst(ctx, out, t, { dur: 0.7, freq: 600, q: 0.7, gain: 0.22, sweepTo: 1800 });
      for (let i = 0; i < 4; i++) tone(ctx, out, t + 0.05 + i * 0.11, { freq: 2400 + i * 140, dur: 0.06, gain: 0.025, type: "triangle" });
      break;
    case "pip":
      tone(ctx, out, t, { freq: 1320, dur: 0.09, gain: 0.06 });
      break;
    case "shutter":
      /* two blades, a few milliseconds apart, and the body's thunk */
      burst(ctx, out, t, { dur: 0.035, freq: 3200, q: 1.4, gain: 0.5, type: "highpass" });
      burst(ctx, out, t + 0.07, { dur: 0.05, freq: 2400, q: 1.1, gain: 0.38, type: "highpass" });
      tone(ctx, out, t, { freq: 140, dur: 0.12, gain: 0.18, slideTo: 70 });
      break;
    case "print":
      /* the little motor feeding paper through */
      tone(ctx, out, t, { freq: 92, dur: 0.9, gain: 0.05, type: "sawtooth" });
      burst(ctx, out, t, { dur: 0.9, freq: 420, q: 2.5, gain: 0.05 });
      break;
  }
}

export function useBoothSound(enabled: boolean) {
  const ctxRef = useRef<{ ctx: Ctx; out: GainNode } | null>(null);

  useEffect(() => {
    return () => {
      ctxRef.current?.ctx.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  return useCallback(
    (kind: BoothSound) => {
      if (!enabled || typeof window === "undefined") return;
      try {
        if (!ctxRef.current) {
          const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!AC) return;
          const ctx = new AC();
          const out = ctx.createGain();
          out.gain.value = 0.8;
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.value = 7000;
          out.connect(lp).connect(ctx.destination);
          ctxRef.current = { ctx, out };
        }
        const { ctx, out } = ctxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        play(ctx, out, kind);
      } catch {
        /* no audio is a fine outcome */
      }
    },
    [enabled]
  );
}
