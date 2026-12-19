"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  title: string;
  icon: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  z: number;
  min?: boolean;
  /** Move keyboard focus into the window when it opens. */
  autoFocus?: boolean;
  onFront: () => void;
  onMin?: () => void; // leave out for dialogs: no minimize or maximize buttons
  onClose: () => void;
  children: React.ReactNode;
};

/* Vista window frame. Dragging writes the offset straight to the element's CSS
   variables (no React render per mouse move) and commits it to state on release. */
export default function Window({
  title, icon, className = "", style, z, min = false, autoFocus, onFront, onMin, onClose, children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const [max, setMax] = useState(false);
  const [pos, setPos] = useState({ dx: 0, dy: 0 });
  const drag = useRef<{ x: number; y: number; nx: number; ny: number } | null>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button") || max || window.innerWidth < 900) return;
    drag.current = { x: e.clientX, y: e.clientY, nx: pos.dx, ny: pos.dy };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current?.classList.add("dragging");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el) return;
    d.nx = pos.dx + e.clientX - d.x;
    d.ny = pos.dy + e.clientY - d.y;
    el.style.setProperty("--dx", `${d.nx}px`);
    el.style.setProperty("--dy", `${d.ny}px`);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    ref.current?.classList.remove("dragging");
    setPos({ dx: d.nx, dy: d.ny });
  };
  const toggleMax = () => setMax((m) => !m);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      className={`window ${className} ${min ? "minimized" : ""} ${max ? "maximized" : ""}`}
      style={{ ...style, "--dx": `${pos.dx}px`, "--dy": `${pos.dy}px`, zIndex: z } as React.CSSProperties}
      inert={min}
      onPointerDown={onFront}
      aria-label={title}
    >
      <header
        className="titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onMin && ((e) => !(e.target as HTMLElement).closest("button") && toggleMax())}
      >
        {icon}
        <span className="titlebar-text">{title}</span>
        <div className="caption">
          {onMin && (
            <>
              <button className="cap cap-min" aria-label="Minimize" onClick={onMin}>
                <span />
              </button>
              <button className="cap cap-max" aria-label={max ? "Restore" : "Maximize"} onClick={toggleMax}>
                <span />
              </button>
            </>
          )}
          <button className="cap cap-close" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
      </header>
      <div className="client">{children}</div>
    </section>
  );
}
