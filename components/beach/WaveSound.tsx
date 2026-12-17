"use client";

import { useEffect, useRef, useState } from "react";
import { tide, waveAt } from "@/lib/book-state";

// The sound of the waves, synthesised in the browser (no audio file to load)
// and driven by the same tide clock as the wave shader, so the rush, the break
// and the fizz of the foam line up with the wave you see.
//
//   pink noise ─ band-pass ─ wash gain ─┐
//              └ high-pass ─ fizz gain ─┼─ master ─ speakers
//   brown noise ─ low-pass ─ rumble ────┘
//
// Off by default (browsers only allow sound after a click anyway); the choice
// is remembered.

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  wash: GainNode;
  washFilter: BiquadFilterNode;
  fizz: GainNode;
  rumble: GainNode;
};

const VOLUME = 0.6;
const STORE = "mk-sound";

function noise(ctx: AudioContext, seconds: number, kind: "pink" | "brown") {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "pink") {
        // Paul Kellet's pink-noise filter.
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
    // Blend the tail into the head so the loop has no seam.
    const n = Math.floor(ctx.sampleRate * 0.25);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      d[len - n + i] = d[len - n + i] * (1 - k) + d[i] * k;
    }
  }
  return buf;
}

function build(): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);

  const pink = ctx.createBufferSource();
  pink.buffer = noise(ctx, 6, "pink");
  pink.loop = true;
  const brown = ctx.createBufferSource();
  brown.buffer = noise(ctx, 7, "brown");
  brown.loop = true;

  const washFilter = ctx.createBiquadFilter();
  washFilter.type = "bandpass";
  washFilter.frequency.value = 700;
  washFilter.Q.value = 0.5;
  const wash = ctx.createGain();
  wash.gain.value = 0;
  pink.connect(washFilter).connect(wash).connect(master);

  const fizzFilter = ctx.createBiquadFilter();
  fizzFilter.type = "highpass";
  fizzFilter.frequency.value = 2600;
  const fizz = ctx.createGain();
  fizz.gain.value = 0;
  pink.connect(fizzFilter).connect(fizz).connect(master);

  const rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = "lowpass";
  rumbleFilter.frequency.value = 380;
  const rumble = ctx.createGain();
  rumble.gain.value = 0;
  brown.connect(rumbleFilter).connect(rumble).connect(master);

  pink.start();
  brown.start();
  return { ctx, master, wash, washFilter, fizz, rumble };
}

export default function WaveSound() {
  const [on, setOn] = useState(false);
  const engine = useRef<Engine | null>(null);
  const wanted = useRef(false);

  // Remembered choice: resume on the first interaction (autoplay rules).
  useEffect(() => {
    if (localStorage.getItem(STORE) !== "on") return;
    wanted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOn(true);
    const kick = () => {
      if (wanted.current) start();
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
  }, []);

  // Follow the tide every frame.
  useEffect(() => {
    let raf = 0;
    let local = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - prev) / 1000, 0.1);
      prev = now;
      local += dt;
      const e = engine.current;
      if (!e || e.ctx.state !== "running") return;
      // The shader's clock if the beach is drawing, otherwise our own.
      const t = now - tide.updatedAt < 300 ? tide.time : local;
      const { ph, reach, strength, smoothstep } = waveAt(t);
      const rush = smoothstep(0.02, 0.26, ph) * (1 - smoothstep(0.26, 0.5, ph));
      const crash = smoothstep(0.2, 0.29, ph) * (1 - smoothstep(0.29, 0.5, ph));
      const foam = smoothstep(0.28, 0.4, ph) * (1 - smoothstep(0.4, 1, ph));
      const at = e.ctx.currentTime;
      e.wash.gain.setTargetAtTime((0.1 + 0.85 * rush + 0.55 * crash) * strength, at, 0.08);
      e.washFilter.frequency.setTargetAtTime(450 + 1500 * reach, at, 0.1);
      e.fizz.gain.setTargetAtTime(0.05 + 0.5 * foam * strength, at, 0.12);
      e.rumble.gain.setTargetAtTime(0.3 + 0.45 * reach * strength, at, 0.15);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => {
      const e = engine.current;
      if (!e) return;
      if (document.hidden) void e.ctx.suspend();
      else if (wanted.current) void e.ctx.resume();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  function start() {
    if (!engine.current) engine.current = build();
    const e = engine.current;
    void e.ctx.resume();
    e.master.gain.cancelScheduledValues(e.ctx.currentTime);
    e.master.gain.setTargetAtTime(VOLUME, e.ctx.currentTime, 0.5);
  }
  function stop() {
    const e = engine.current;
    if (!e) return;
    e.master.gain.cancelScheduledValues(e.ctx.currentTime);
    e.master.gain.setTargetAtTime(0, e.ctx.currentTime, 0.15);
    window.setTimeout(() => {
      if (!wanted.current) void e.ctx.suspend();
    }, 700);
  }

  const toggle = () => {
    const next = !on;
    wanted.current = next;
    setOn(next);
    localStorage.setItem(STORE, next ? "on" : "off");
    if (next) start();
    else stop();
  };

  return (
    <button type="button" className="pill" aria-pressed={on} onClick={toggle} title={on ? "Mute the waves" : "Hear the waves"}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {on ? (
          <>
            <path d="M16.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 6a8.5 8.5 0 0 1 0 12" />
          </>
        ) : (
          <path d="M17 9l5 6M22 9l-5 6" />
        )}
      </svg>
      <span className="sr-only sm:not-sr-only">Waves</span>
    </button>
  );
}
