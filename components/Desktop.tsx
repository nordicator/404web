"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Icon, IconDefs } from "./Icons";
import Mascot from "./Mascot";
import Sky from "./Sky";
import Window from "./Window";
import {
  Clock, CommunityPane, FaqPane, HomePane, PrizesPane, RegisterPane, SchedulePane, SponsorsPane,
} from "./Panes";
import { EVENT, SECTIONS } from "@/lib/content";
import { blip, setPrefs, THEMES, usePrefs, type Theme } from "@/lib/stores";

const Logo = ({ h = 18 }: { h?: number }) => (
  <Image src="/brand/logo.png" alt="" width={Math.round((h * 816) / 616)} height={h} />
);

// Window heights in px (they shrink to fit short screens and scroll inside)
const HEIGHTS: Record<string, number> = {
  register: 400, sponsors: 660, prizes: 300, schedule: 450, faq: 430, community: 270,
};

export default function Desktop() {
  const { theme, sound, bubbles, fish } = usePrefs();
  const [startOpen, setStartOpen] = useState(false);
  const [balloon, setBalloon] = useState<{ title: string; text: string; id: number } | null>(null);
  // Open windows from back to front; `mins` holds the minimized ones
  const [stack, setStack] = useState<string[]>(["main"]);
  const [mins, setMins] = useState<string[]>([]);
  const front = stack.findLast((id) => !mins.includes(id));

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

  const raise = (id: string) => setStack((st) => (st.at(-1) === id ? st : [...st.filter((w) => w !== id), id]));
  const restore = (id: string) => setMins((m) => m.filter((w) => w !== id));
  const openWin = (id: string) => {
    blip("open");
    raise(id);
    restore(id);
  };
  const minimize = (id: string) => setMins((m) => [...m, id]);
  const closeWin = (id: string) => {
    setStack((st) => st.filter((w) => w !== id));
    restore(id);
  };
  // props every window shares
  const win = (id: string) => ({
    z: 10 + stack.indexOf(id),
    min: mins.includes(id),
    onFront: () => raise(id),
    onClose: () => closeWin(id),
  });

  const go = (action: string) => {
    setStartOpen(false);
    if (action === "main" || action === "settings" || SECTIONS.some((x) => x.id === action)) {
      openWin(action);
    } else if (action === "signup") {
      if (EVENT.registerUrl) window.open(EVENT.registerUrl, "_blank");
      else notify("Registration opens soon!", "Check back shortly. We're polishing the bubbles.");
    } else if (action === "discord") {
      if (EVENT.discordUrl) window.open(EVENT.discordUrl, "_blank");
      else notify("Community coming soon", "Our Discord link will pop up right here.");
    } else if (action === "sponsor") {
      if (EVENT.sponsorEmail) window.location.href = `mailto:${EVENT.sponsorEmail}?subject=Sponsoring%20${EVENT.name}`;
      else notify("Sponsorship info coming soon", "We'd love to have you. Contact details will be here shortly.");
    }
  };

  const setTheme = (t: Theme) => {
    blip("open");
    setPrefs({ theme: t });
  };
  const cycleTheme = () => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
  const toggleSound = () => setPrefs((p) => ({ sound: !p.sound }));

  const panes: Record<string, React.ReactNode> = {
    register: <RegisterPane go={go} />,
    sponsors: <SponsorsPane go={go} />,
    prizes: <PrizesPane />,
    schedule: <SchedulePane />,
    faq: <FaqPane />,
    community: <CommunityPane go={go} />,
  };
  const tasks = [
    { id: "main", label: EVENT.name, icon: <Logo /> },
    ...SECTIONS.map((x) => ({ id: x.id, label: x.label, icon: <Icon name={x.icon} size={18} /> })),
    { id: "settings", label: "Personalize", icon: <Icon name="tools" size={18} /> },
  ].filter((t) => stack.includes(t.id));

  return (
    <>
      <IconDefs />
      <Sky bubbles={bubbles} fish={fish} />

      <main className="desktop" onPointerDown={() => startOpen && setStartOpen(false)}>
        {/* ---- main window ---- */}
        {stack.includes("main") && (
          <Window {...win("main")} title={EVENT.name} icon={<Logo />} className="main-win" onMin={() => minimize("main")}>
            <div className="pane">
              <HomePane go={go} cycleTheme={cycleTheme} sound={sound} toggleSound={toggleSound} />
            </div>
          </Window>
        )}

        {!stack.includes("main") && (
          <button className="item desk-icon" onClick={() => openWin("main")}>
            <Logo h={56} />
            <b>{EVENT.name}</b>
            <small>click to reopen</small>
          </button>
        )}

        {/* ---- one window per section ---- */}
        {SECTIONS.map(
          (x, i) =>
            stack.includes(x.id) && (
              <Window
                key={x.id}
                {...win(x.id)}
                title={x.label}
                icon={<Icon name={x.icon} size={18} />}
                className="sub-win"
                style={{ "--i": i, "--h": `${HEIGHTS[x.id]}px` } as React.CSSProperties}
                autoFocus
                onMin={() => minimize(x.id)}
              >
                <div className="pane">{panes[x.id]}</div>
              </Window>
            )
        )}

        {/* ---- settings dialog ---- */}
        {stack.includes("settings") && (
          <Window {...win("settings")} title="Personalize" icon={<Icon name="tools" size={16} />} className="dialog" autoFocus>
            <div className="dialog-body">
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
                <button className="vbtn vbtn-default" onClick={() => closeWin("settings")}>
                  OK
                </button>
              </div>
            </div>
          </Window>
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
            <button onClick={() => go("main")}>
              <Icon name="home" size={28} />
              Home
            </button>
            {SECTIONS.map((t) => (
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
          {tasks.map((t) => (
            <button
              key={t.id}
              className={`task ${front === t.id ? "on" : ""}`}
              title={t.label}
              onClick={() => {
                if (front === t.id && t.id !== "settings") minimize(t.id);
                else {
                  raise(t.id);
                  restore(t.id);
                }
              }}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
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
