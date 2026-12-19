"use client";

import { memo, useEffect, useRef } from "react";
import { makeShoal } from "@/lib/fish";
import { blip } from "@/lib/stores";

type Bubble = { x: number; y: number; r: number; vy: number; wob: number; ph: number };
type Spark = { x: number; y: number; s: number; tw: number; ph: number };
type Shard = { x: number; y: number; vx: number; vy: number; life: number };

const SPRITE = 128; // bubble sprite size in px

/** Draw one glossy bubble into an offscreen canvas once; every frame just blits it. */
function makeBubbleSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const ctx = c.getContext("2d")!;
  const r = SPRITE / 2 - 1;
  const g = ctx.createRadialGradient(r * 0.65, r * 0.6, r * 0.1, r + 1, r + 1, r);
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(0.5, "rgba(180,230,255,0.08)");
  g.addColorStop(0.85, "rgba(160,220,255,0.18)");
  g.addColorStop(1, "rgba(255,255,255,0.6)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(r + 1, r + 1, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath();
  ctx.ellipse(r * 0.65, r * 0.55, r * 0.28, r * 0.14, -0.6, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

// Fibre-optic light streaks. Static geometry: built once at module load.
const FIBRES = Array.from({ length: 40 }, (_, i) => {
  const o = i * 10;
  return {
    d: `M ${-200 + o * 0.4} ${1150 - o * 0.3} C ${300 + o * 0.6} ${900 - o}, ${700 + o * 0.5} ${1000 - o * 0.8}, 2100 ${700 - o * 0.9}`,
    op: 0.16 + ((i * 37) % 10) / 24,
    wd: ((i * 13) % 3) * 0.8 + 0.8,
  };
});

/**
 * Background: CSS gradient + static SVG streaks (animated only via a GPU transform)
 * + one canvas for sparkles, fish and clickable bubbles.
 */
function Sky({ bubbles, fish }: { bubbles: boolean; fish: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubblesOn = useRef(bubbles);
  useEffect(() => {
    bubblesOn.current = bubbles;
  }, [bubbles]);
  const fishOn = useRef(fish);
  useEffect(() => {
    fishOn.current = fish;
  }, [fish]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const sprite = makeBubbleSprite();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // soft background art doesn't need retina resolution: keeps fill-rate low
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let w = 0,
      h = 0,
      raf = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const sparks: Spark[] = Array.from({ length: 90 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: Math.random() * 2 + 0.6,
      tw: Math.random() * 0.03 + 0.005,
      ph: Math.random() * Math.PI * 2,
    }));
    const newBubble = (x?: number, y?: number): Bubble => ({
      x: x ?? Math.random() * w,
      y: y ?? h + 40 + Math.random() * h * 0.5,
      r: Math.random() * 22 + 8,
      vy: Math.random() * 0.5 + 0.25,
      wob: Math.random() * 0.8 + 0.2,
      ph: Math.random() * Math.PI * 2,
    });
    const bs: Bubble[] = Array.from({ length: 14 }, () => {
      const b = newBubble();
      b.y = Math.random() * h;
      return b;
    });
    let shards: Shard[] = [];
    const shoal = makeShoal(w, h);
    const onMove = (e: PointerEvent) => {
      shoal.pointer.x = e.clientX;
      shoal.pointer.y = e.clientY;
    };
    canvas.addEventListener("pointermove", onMove, { passive: true });
    // once the cursor is over the window or taskbar, the fish stop noticing it
    const onLeave = () => {
      shoal.pointer.x = shoal.pointer.y = -999;
    };
    canvas.addEventListener("pointerleave", onLeave);

    let t = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // cap at ~60fps on high-refresh screens
      if (now - last < 15) return;
      last = now;
      t++;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#dff2ff";
      for (const s of sparks) {
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(s.ph + t * s.tw));
        ctx.fillRect(s.x, s.y, s.s, s.s);
        if (!reduce && (s.y -= 0.05) < -2) s.y = h + 2;
      }
      ctx.globalAlpha = 1;

      if (fishOn.current) shoal.draw(ctx, w, h, t, reduce);

      if (bubblesOn.current) {
        for (let i = 0; i < bs.length; i++) {
          const b = bs[i];
          if (!reduce) {
            b.y -= b.vy;
            b.x += Math.sin(b.ph + t * 0.01) * b.wob * 0.3;
          }
          if (b.y < -b.r - 10) bs[i] = newBubble();
          ctx.drawImage(sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
      }

      if (shards.length) {
        shards = shards.filter((p) => p.life > 0);
        ctx.fillStyle = "#fff";
        for (const p of shards) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.05;
          p.life -= 0.03;
          ctx.globalAlpha = Math.max(p.life, 0);
          ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(tick);

    const onClick = (e: MouseEvent) => {
      const hit = !bubblesOn.current ? -1 : bs.findIndex((b) => Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.r + 6);
      if (hit >= 0) {
        const b = bs[hit];
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          shards.push({ x: b.x, y: b.y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5, life: 1 });
        }
        bs[hit] = newBubble();
        blip("pop");
        return;
      }
      // poke a fish: it darts away and burps a bubble
      const mouth = fishOn.current ? shoal.poke(e.clientX, e.clientY) : null;
      if (mouth) blip("click");
      if (bubblesOn.current) {
        // clicking empty sky blows a new bubble
        bs.push(newBubble(mouth?.x ?? e.clientX, mouth?.y ?? e.clientY));
        if (bs.length > 30) bs.shift();
      }
    };
    canvas.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="sky" aria-hidden>
      <div className="sky-glow" />
      <div className="fibres">
        <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="fibre" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".35" stopColor="var(--fibre)" stopOpacity="1" />
              <stop offset=".7" stopColor="#fff" stopOpacity=".9" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {FIBRES.map((f, i) => (
            <path key={i} d={f.d} stroke="url(#fibre)" strokeWidth={f.wd} fill="none" opacity={f.op} />
          ))}
          <path className="swoosh" d="M -100 1080 C 500 760, 1200 1060, 2020 820 L 2020 1080 Z" />
        </svg>
      </div>
      <canvas ref={canvasRef} className="sky-canvas" />
    </div>
  );
}

export default memo(Sky);
