/* Fish for the background canvas. Each species is painted once, then pre-bent into a
   short swim cycle, so a frame on screen is a single drawImage per fish. */

const W = 200; // sprite cell size, fish faces right
const H = 130;
const FRAMES = 16;

type Species = {
  body: [string, string, string]; // back, middle, belly
  fin: [string, string];
  line: string;
  tall: number; // half body height
  mark: "bands" | "stripe" | "glow";
};

const SPECIES: Species[] = [
  { body: ["#ff7a18", "#ffa63d", "#ffe0a0"], fin: ["#ffb347", "#f2600c"], line: "#b34700", tall: 32, mark: "bands" },
  { body: ["#1447d8", "#2f8dff", "#a9e4ff"], fin: ["#ffe45c", "#f5b400"], line: "#0b2f94", tall: 36, mark: "stripe" },
  { body: ["#7ed321", "#c9f25a", "#fbffd6"], fin: ["#5fe3d0", "#129c9c"], line: "#3f8a12", tall: 40, mark: "bands" },
  { body: ["#1aa7c9", "#5ff0ff", "#f2ffff"], fin: ["#ff9ec4", "#ff4f7d"], line: "#0d6f96", tall: 20, mark: "glow" },
];

function paint(s: Species) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const cy = H / 2;
  const t = s.tall;
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.strokeStyle = s.line;

  const finFill = g.createLinearGradient(0, cy - 50, 0, cy + 50);
  finFill.addColorStop(0, s.fin[0]);
  finFill.addColorStop(1, s.fin[1]);
  const fin = (d: string) => {
    const p = new Path2D(d);
    g.fillStyle = finFill;
    g.fill(p);
    g.stroke(p);
  };
  // tail, dorsal, belly fins
  fin(`M62 ${cy} C42 ${cy - 12} 30 ${cy - 34} 12 ${cy - 36} C22 ${cy - 14} 22 ${cy + 14} 12 ${cy + 36} C30 ${cy + 34} 42 ${cy + 12} 62 ${cy}Z`);
  fin(`M78 ${cy - t * 0.6} C88 ${cy - t - 22} 118 ${cy - t - 20} 142 ${cy - t * 0.7}Z`);
  fin(`M92 ${cy + t * 0.7} C88 ${cy + t + 18} 104 ${cy + t + 16} 122 ${cy + t * 0.8}Z`);

  const body = new Path2D(
    `M50 ${cy} C78 ${cy - t * 1.35} 150 ${cy - t * 1.35} 186 ${cy} C150 ${cy + t * 1.35} 78 ${cy + t * 1.35} 50 ${cy}Z`,
  );
  const fill = g.createLinearGradient(0, cy - t, 0, cy + t);
  s.body.forEach((col, i) => fill.addColorStop(i / 2, col));
  g.fillStyle = fill;
  g.fill(body);

  g.save();
  g.clip(body);
  if (s.mark === "bands") {
    g.strokeStyle = "rgba(255,255,255,.92)";
    g.lineWidth = 12;
    for (const x of [88, 138]) g.stroke(new Path2D(`M${x} ${cy - 50} Q${x + 14} ${cy} ${x} ${cy + 50}`));
  } else if (s.mark === "stripe") {
    g.strokeStyle = "rgba(6,20,90,.75)";
    g.lineWidth = 11;
    g.stroke(new Path2D(`M54 ${cy} C90 ${cy - 26} 120 ${cy - 22} 150 ${cy - 8}`));
  } else {
    g.strokeStyle = "#ff4f7d";
    g.lineWidth = 7;
    g.stroke(new Path2D(`M50 ${cy + 5} L150 ${cy + 5}`));
  }
  // wet Aero gloss over the top half
  const gloss = g.createLinearGradient(0, cy - t, 0, cy);
  gloss.addColorStop(0, "rgba(255,255,255,.85)");
  gloss.addColorStop(1, "rgba(255,255,255,.08)");
  g.fillStyle = gloss;
  g.beginPath();
  g.ellipse(120, cy - t * 0.52, 54, t * 0.36, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = s.line;
  g.lineWidth = 2;
  g.stroke(body);

  fin(`M120 ${cy + 4} C104 ${cy + 4} 94 ${cy + 14} 94 ${cy + 24} C108 ${cy + 24} 120 ${cy + 16} 120 ${cy + 4}Z`);

  const dot = (x: number, y: number, r: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  dot(160, cy - 5, 8, "#fff");
  dot(162, cy - 5, 5.5, "#10204a");
  dot(164, cy - 7.5, 2, "#fff");
  return c;
}

/** Bend the painted fish into a swim cycle: the wave grows from the head to the tail. */
function makeSheet(s: Species) {
  const src = paint(s);
  const c = document.createElement("canvas");
  c.width = W * FRAMES;
  c.height = H;
  const g = c.getContext("2d")!;
  for (let f = 0; f < FRAMES; f++) {
    const phase = (f / FRAMES) * Math.PI * 2;
    for (let x = 0; x < W; x += 1) {
      const k = 1 - x / W;
      g.drawImage(src, x, 0, 1, H, f * W + x, Math.sin(phase + k * 3) * k * k * 13, 1, H);
    }
  }
  return c;
}

type Fish = {
  kind: number;
  x: number;
  y: number;
  lane: number; // height it drifts back to
  dir: 1 | -1;
  size: number;
  speed: number;
  boost: number; // extra speed while startled
  vy: number;
  ph: number;
};

export function makeShoal(width: number, height: number) {
  const sheets = SPECIES.map(makeSheet);
  const pointer = { x: -999, y: -999 };
  const fish: Fish[] = [];

  // Mostly swim above and below the window, where they are easiest to see
  const pickLane = (h: number) => {
    const r = Math.random();
    if (r < 0.35) return h * (0.04 + Math.random() * 0.08);
    if (r < 0.75) return h * (0.83 + Math.random() * 0.08);
    return h * (0.2 + Math.random() * 0.6);
  };

  const small = width < 900;
  for (let i = 0; i < (small ? 4 : 8); i++) {
    const lane = pickLane(height);
    const size = (small ? 46 : 64) + Math.random() * 40;
    fish.push({
      kind: i % 3, x: Math.random() * width, y: lane, lane, size,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: 0.45 + Math.random() * 0.6, boost: 0, vy: 0, ph: Math.random() * 10,
    });
  }
  // one little school that travels together
  const sx = Math.random() * width;
  const sy = height * 0.86;
  for (let i = 0; i < (small ? 5 : 9); i++) {
    const lane = sy + (Math.random() - 0.5) * 70;
    fish.push({
      kind: 3, x: sx + (Math.random() - 0.5) * 200, y: lane, lane, size: 30 + Math.random() * 8,
      dir: 1, speed: 0.95, boost: 0, vy: 0, ph: Math.random() * 10,
    });
  }

  const startle = (f: Fish, x: number, y: number, power: number) => {
    // the school always keeps heading the same way, so it never scatters for good
    if (f.boost < 1 && f.kind !== 3) f.dir = f.x >= x ? 1 : -1;
    f.boost = Math.max(f.boost, power);
    f.vy += f.y >= y ? power * 0.25 : -power * 0.25;
  };

  return {
    pointer,
    /** Startle the fish under the point. Returns its mouth position, or null on a miss. */
    poke(x: number, y: number) {
      const f = fish.find((q) => Math.abs(q.x - x) < q.size * 0.5 && Math.abs(q.y - y) < q.size * 0.32);
      if (!f) return null;
      const mouth = { x: f.x + f.dir * f.size * 0.45, y: f.y };
      startle(f, x, y, 7);
      return mouth;
    },
    draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, still: boolean) {
      for (const f of fish) {
        if (!still) {
          if (Math.hypot(f.x - pointer.x, f.y - pointer.y) < f.size * 0.8 && f.boost < 1) {
            startle(f, pointer.x, pointer.y, 3.5);
          }
          f.boost *= 0.97;
          f.vy = (f.vy + (f.lane - f.y) * 0.0006) * 0.95;
          f.x += f.dir * (f.speed + f.boost);
          f.y += f.vy + Math.sin(f.ph + t * 0.015) * 0.18;
          f.ph += f.boost * 0.02;
          // left the screen: come back from the other side (the school keeps its spacing)
          const m = 160;
          if (f.x > w + m) f.x = -m;
          else if (f.x < -m) f.x = w + m;
          else if (f.lane > h) f.lane = h * 0.86;
        }
        const speed = 0.16 + f.speed * 0.12;
        const frame = still ? 0 : Math.floor((t * speed + f.ph * 6) % FRAMES);
        const fh = (f.size * H) / W;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.dir, 1);
        ctx.rotate(Math.max(-0.35, Math.min(0.35, f.vy * 0.2)));
        ctx.drawImage(sheets[f.kind], frame * W, 0, W, H, -f.size / 2, -fh / 2, f.size, fh);
        ctx.restore();
      }
    },
  };
}
