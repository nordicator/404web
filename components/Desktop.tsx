"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, IconDefs } from "./Icons";
import Mascot from "./Mascot";
import Sky from "./Sky";
import { Clock, FaqPane, HomePane, PrizesPane, SchedulePane, SponsorsPane } from "./Panes";
import { EVENT, TABS } from "@/lib/content";
import { blip, setPrefs, THEMES, usePrefs, type Theme } from "@/lib/stores";

/* ---------- window state ----------
   Dragging writes the offset straight to the element's CSS variables (no React
   render per mouse move) and commits it to state once on release. */
type WinState = { open: boolean; min: boolean; max: boolean; dx: number; dy: number };
function useWin(ref: React.RefObject<HTMLElement | null>, initial: Partial<WinState> = {}) {
  const [s, set] = useState<WinState>({ open: true, min: false, max: false, dx: 0, dy: 0, ...initial });
  const drag = useRef<{ x: number; y: number; dx: number; dy: number; nx: number; ny: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button") || s.max || window.innerWidth < 900) return;
    drag.current = { x: e.clientX, y: e.clientY, dx: s.dx, dy: s.dy, nx: s.dx, ny: s.dy };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current?.classList.add("dragging");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el) return;
    d.nx = d.dx + e.clientX - d.x;
    d.ny = d.dy + e.clientY - d.y;
    el.style.setProperty("--dx", `${d.nx}px`);
    el.style.setProperty("--dy", `${d.ny}px`);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    ref.current?.classList.remove("dragging");
    set((p) => ({ ...p, dx: d.nx, dy: d.ny }));
  };
  const style = { "--dx": `${s.dx}px`, "--dy": `${s.dy}px` } as React.CSSProperties;
  return { s, set, style, dragProps: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } };
}

function Caption({ onMin, onMax, onClose }: { onMin?: () => void; onMax?: () => void; onClose: () => void }) {
  return (
    <div className="caption">
      {onMin && (
        <button className="cap cap-min" aria-label="Minimize" onClick={onMin}>
          <span />
        </button>
      )}
      {onMax && (
        <button className="cap cap-max" aria-label="Maximize" onClick={onMax}>
          <span />
        </button>
      )}
      <button className="cap cap-close" aria-label="Close" onClick={onClose}>
        ✕
      </button>
    </div>
  );
}

const Logo = ({ h = 18 }: { h?: number }) => (
  <Image src="/brand/logo.png" alt="" width={Math.round((h * 816) / 616)} height={h} />
);

export default function Desktop() {
  const [tab, setTab] = useState("home");
  const { theme, sound, bubbles, fish } = usePrefs();
  const [startOpen, setStartOpen] = useState(false);
  const [balloon, setBalloon] = useState<{ title: string; text: string; id: number } | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const settingsRef = useRef<HTMLElement>(null);
  const main = useWin(mainRef);
  const settings = useWin(settingsRef, { open: false });
  const [front, setFront] = useState<"main" | "settings">("main");

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  const notify = useCallback((title: string, text: string) => {
    blip("ding");
    setBalloon({ title, text, id: Date.now() });
  }, []);
  useEffect(() => {
    if (!balloon) return;
    const id = setTimeout(() => setBalloon(null), 4500);
    return () => clearTimeout(id);
  }, [balloon]);

  const openMain = () => {
    main.set((p) => ({ ...p, open: true, min: false }));
    setFront("main");
  };
  const openSettings = () => {
    blip("open");
    settings.set((p) => ({ ...p, open: true, min: false }));
    setFront("settings");
  };

  const go = (action: string) => {
    setStartOpen(false);
    if (TABS.some((t) => t.id === action)) {
      blip("click");
      openMain();
      setTab(action);
    } else if (action === "register") {
      if (EVENT.registerUrl) window.open(EVENT.registerUrl, "_blank");
      else notify("Registration opens soon!", "Check back shortly. We're polishing the bubbles.");
    } else if (action === "discord") {
      if (EVENT.discordUrl) window.open(EVENT.discordUrl, "_blank");
      else notify("Community coming soon", "Our Discord link will pop up right here.");
    } else if (action === "sponsor") {
      if (EVENT.sponsorEmail) window.location.href = `mailto:${EVENT.sponsorEmail}?subject=Sponsoring%20${EVENT.name}`;
      else notify("Sponsorship info coming soon", "We'd love to have you. Contact details will be here shortly.");
    } else if (action === "settings") {
      openSettings();
    }
  };

  const setTheme = (t: Theme) => {
    blip("open");
    setPrefs({ theme: t });
  };
  const cycleTheme = () => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
  const toggleSound = () => setPrefs((p) => ({ sound: !p.sound }));

  // arrow keys move between tabs
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[n].id);
    tabRefs.current[n]?.focus();
  };

  return (
    <>
      <IconDefs />
      <Sky bubbles={bubbles} fish={fish} />

      <main className="desktop" onPointerDown={() => startOpen && setStartOpen(false)}>
        {/* ---- main window ---- */}
        {main.s.open && (
          <section
            ref={mainRef}
            className={`window main-win ${main.s.min ? "minimized" : ""} ${main.s.max ? "maximized" : ""}`}
            style={{ ...main.style, zIndex: front === "main" ? 20 : 10 }}
            onPointerDown={() => setFront("main")}
            aria-label={`${EVENT.name} window`}
          >
            <header
              className="titlebar"
              {...main.dragProps}
              onDoubleClick={() => main.set((p) => ({ ...p, max: !p.max }))}
            >
              <Logo />
              <span className="titlebar-text">{EVENT.name}</span>
              <Caption
                onMin={() => main.set((p) => ({ ...p, min: true }))}
                onMax={() => main.set((p) => ({ ...p, max: !p.max }))}
                onClose={() => main.set((p) => ({ ...p, open: false, max: false, dx: 0, dy: 0 }))}
              />
            </header>

            <nav className="tabs" role="tablist" aria-label="Sections">
              {TABS.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  aria-selected={tab === t.id}
                  tabIndex={tab === t.id ? 0 : -1}
                  className={`tab ${tab === t.id ? "active" : ""}`}
                  onClick={() => {
                    blip("click");
                    setTab(t.id);
                  }}
                  onKeyDown={(e) => onTabKey(e, i)}
                >
                  <Icon name={t.icon} size={18} />
                  <span>{t.label}</span>
                </button>
              ))}
            </nav>

            <div className="client">
              <div className="pane" key={tab} role="tabpanel">
                {tab === "home" && (
                  <HomePane go={go} cycleTheme={cycleTheme} sound={sound} toggleSound={toggleSound} />
                )}
                {tab === "sponsors" && <SponsorsPane go={go} />}
                {tab === "schedule" && <SchedulePane />}
                {tab === "prizes" && <PrizesPane />}
                {tab === "faq" && <FaqPane />}
              </div>
            </div>
          </section>
        )}

        {!main.s.open && (
          <button
            className="item desk-icon"
            onClick={() => {
              blip("open");
              openMain();
            }}
          >
            <Logo h={56} />
            <b>{EVENT.name}</b>
            <small>click to reopen</small>
          </button>
        )}

        {/* ---- settings dialog ---- */}
        {settings.s.open && (
          <section
            ref={settingsRef}
            className={`window dialog ${settings.s.min ? "minimized" : ""}`}
            style={{ ...settings.style, zIndex: front === "settings" ? 20 : 10 }}
            onPointerDown={() => setFront("settings")}
            aria-label="Personalize"
          >
            <header className="titlebar" {...settings.dragProps}>
              <Icon name="tools" size={16} />
              <span className="titlebar-text">Personalize</span>
              <Caption onClose={() => settings.set((p) => ({ ...p, open: false }))} />
            </header>
            <div className="client dialog-body">
              <h3 className="dialog-title">Change the look of {EVENT.name}</h3>
              <div className="swatches" role="radiogroup" aria-label="Theme">
                {THEMES.map((t) => (
                  <button
                    key={t}
                    role="radio"
                    aria-checked={theme === t}
                    className={`item swatch swatch-${t} ${theme === t ? "selected" : ""}`}
                    onClick={() => setTheme(t)}
                  >
                    <span />
                    {t[0].toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <label className="check">
                <input type="checkbox" checked={sound} onChange={(e) => setPrefs({ sound: e.target.checked })} />
                <span className="box" /> Play sound effects
              </label>
              <label className="check">
                <input type="checkbox" checked={bubbles} onChange={(e) => setPrefs({ bubbles: e.target.checked })} />
                <span className="box" /> Show floating bubbles
              </label>
              <label className="check">
                <input type="checkbox" checked={fish} onChange={(e) => setPrefs({ fish: e.target.checked })} />
                <span className="box" /> Show swimming fish
              </label>
              <div className="dialog-actions">
                <button className="vbtn vbtn-default" onClick={() => settings.set((p) => ({ ...p, open: false }))}>
                  OK
                </button>
              </div>
            </div>
          </section>
        )}

        <Mascot />
      </main>

      {/* ---- balloon notification ---- */}
      {balloon && (
        <div className="balloon" key={balloon.id} role="status" onClick={() => setBalloon(null)}>
          <Logo h={26} />
          <div>
            <b>{balloon.title}</b>
            <p>{balloon.text}</p>
          </div>
        </div>
      )}

      {/* ---- start menu ---- */}
      {startOpen && (
        <div className="start-menu">
          <div className="start-left">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => go(t.id)}>
                <Icon name={t.icon} size={28} />
                {t.label}
              </button>
            ))}
          </div>
          <div className="start-right">
            <div className="start-user">
              <Logo h={34} />
            </div>
            <button onClick={() => go("register")}>Register</button>
            <button onClick={() => go("discord")}>Community</button>
            <button onClick={() => go("settings")}>Personalize</button>
          </div>
        </div>
      )}

      {/* ---- taskbar ---- */}
      <footer className="taskbar">
        <button
          className={`orb ${startOpen ? "on" : ""}`}
          aria-label="Start"
          aria-expanded={startOpen}
          onClick={() => {
            blip("click");
            setStartOpen((o) => !o);
          }}
        >
          <Logo h={24} />
        </button>
        <div className="tasks">
          {main.s.open && (
            <button
              className={`task ${!main.s.min && front === "main" ? "on" : ""}`}
              onClick={() => {
                if (main.s.min) openMain();
                else if (front === "main") main.set((p) => ({ ...p, min: true }));
                else setFront("main");
              }}
            >
              <Logo />
              <span>{EVENT.name}</span>
            </button>
          )}
          {settings.s.open && (
            <button className={`task ${front === "settings" ? "on" : ""}`} onClick={openSettings}>
              <Icon name="tools" size={18} />
              <span>Personalize</span>
            </button>
          )}
        </div>
        <div className="tray">
          <button
            className="tray-btn"
            onClick={toggleSound}
            aria-label={sound ? "Mute" : "Unmute"}
            title={sound ? "Mute" : "Unmute"}
          >
            <Icon name="speaker" size={16} className={sound ? "" : "muted"} />
          </button>
          <Clock />
        </div>
      </footer>
    </>
  );
}
