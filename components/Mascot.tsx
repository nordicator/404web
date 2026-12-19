"use client";

import Image from "next/image";
import { memo, useEffect, useRef, useState } from "react";
import { blip } from "@/lib/stores";

const LINES = [
  "hi!! welcome to Hack404 ✨",
  "pop the bubbles, I dare you",
  "psst… try the Personalize window",
  "404: sleep not found",
  "you can drag me around, y'know",
  "bring snacks. for me. please",
  "click the logo orb down there ↙",
  "build something shiny!",
];

/* Floating, draggable mascot that says things when clicked. */
function Mascot() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [line, setLine] = useState<string | null>(null);
  const [hop, setHop] = useState(0);
  const idx = useRef(0);
  const drag = useRef<{ sx: number; sy: number; x: number; y: number; moved: boolean } | null>(null);

  // say hello shortly after load, then pipe up now and then
  useEffect(() => {
    const first = setTimeout(() => setLine(LINES[0]), 1800);
    const idle = setInterval(() => {
      idx.current = (idx.current + 1) % LINES.length;
      setLine(LINES[idx.current]);
    }, 26000);
    return () => {
      clearTimeout(first);
      clearInterval(idle);
    };
  }, []);
  useEffect(() => {
    if (!line) return;
    const id = setTimeout(() => setLine(null), 4200);
    return () => clearTimeout(id);
  }, [line]);

  const speak = () => {
    idx.current = (idx.current + 1) % LINES.length;
    setLine(LINES[idx.current]);
    setHop((h) => h + 1);
    blip("pop");
  };

  return (
    <div
      className="mascot"
      style={{ translate: `${pos.x}px ${pos.y}px` }}
      onPointerDown={(e) => {
        drag.current = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.sx;
        const dy = e.clientY - d.sy;
        if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
        if (d.moved) setPos({ x: d.x + dx, y: d.y + dy });
      }}
      onPointerUp={() => {
        if (drag.current && !drag.current.moved) speak();
        drag.current = null;
      }}
      onPointerCancel={() => (drag.current = null)}
    >
      {line && (
        <div className="mascot-say" key={line + hop} role="status">
          {line}
        </div>
      )}
      <div className="mascot-float">
        <Image
          key={hop}
          src="/brand/mascot.png"
          alt="Hack404 mascot"
          width={916}
          height={899}
          priority
          draggable={false}
          className={`mascot-img ${hop ? "hop" : ""}`}
        />
      </div>
    </div>
  );
}

export default memo(Mascot);
