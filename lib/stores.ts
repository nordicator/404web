"use client";

import { useSyncExternalStore } from "react";

/* Small external stores so only the components that read them re-render. */

// ---- 1-second ticker (null during SSR so markup matches on hydration) ----
let nowValue = 0;
let nowTimer: ReturnType<typeof setInterval> | undefined;
const nowSubs = new Set<() => void>();
function subscribeNow(cb: () => void) {
  nowSubs.add(cb);
  if (!nowTimer) {
    nowValue = Date.now();
    nowTimer = setInterval(() => {
      nowValue = Date.now();
      nowSubs.forEach((f) => f());
    }, 1000);
  }
  return () => {
    nowSubs.delete(cb);
    if (!nowSubs.size) {
      clearInterval(nowTimer);
      nowTimer = undefined;
    }
  };
}
const getNow = () => nowValue || Date.now();
export function useNow(): number | null {
  return useSyncExternalStore(subscribeNow, getNow, () => null);
}

// ---- saved preferences ----
export const THEMES = ["aqua", "eco", "aurora"] as const;
export type Theme = (typeof THEMES)[number];
export type Prefs = { theme: Theme; sound: boolean; bubbles: boolean; fish: boolean };
const DEFAULT_PREFS: Prefs = { theme: "aqua", sound: true, bubbles: true, fish: true };
let prefs: Prefs | null = null;
const prefSubs = new Set<() => void>();

function readPrefs(): Prefs {
  if (prefs) return prefs;
  try {
    const p = JSON.parse(localStorage.getItem("h404-prefs") || "{}");
    prefs = {
      theme: THEMES.includes(p.theme) ? p.theme : DEFAULT_PREFS.theme,
      sound: typeof p.sound === "boolean" ? p.sound : true,
      bubbles: typeof p.bubbles === "boolean" ? p.bubbles : true,
      fish: typeof p.fish === "boolean" ? p.fish : true,
    };
  } catch {
    prefs = DEFAULT_PREFS;
  }
  return prefs;
}
export function setPrefs(patch: Partial<Prefs> | ((p: Prefs) => Partial<Prefs>)) {
  const cur = readPrefs();
  prefs = { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) };
  try {
    localStorage.setItem("h404-prefs", JSON.stringify(prefs));
  } catch {}
  prefSubs.forEach((f) => f());
}
export function usePrefs() {
  return useSyncExternalStore(
    (cb) => {
      prefSubs.add(cb);
      return () => prefSubs.delete(cb);
    },
    readPrefs,
    () => DEFAULT_PREFS
  );
}

// ---- tiny synth for clicky Aero sounds ----
let actx: AudioContext | null = null;
export type Blip = "pop" | "click" | "open" | "ding";
export function blip(kind: Blip) {
  if (!readPrefs().sound) return;
  try {
    actx ??= new AudioContext();
    const t = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.connect(g).connect(actx.destination);
    const f: Record<Blip, [number, number, number]> = {
      pop: [900, 1800, 0.08],
      click: [1400, 1100, 0.04],
      open: [520, 1040, 0.18],
      ding: [1320, 1320, 0.35],
    };
    const [a, b, d] = f[kind];
    o.type = "sine";
    o.frequency.setValueAtTime(a, t);
    o.frequency.exponentialRampToValueAtTime(b, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t);
    o.stop(t + d + 0.02);
  } catch {}
}
