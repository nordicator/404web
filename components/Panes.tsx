"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "./Icons";
import { blip, useNow } from "@/lib/stores";
import { DATES, EVENT, FAQ, PRIZES, SCHEDULE, SECTIONS, SPONSORS } from "@/lib/content";

/* Each ticking widget subscribes to the clock on its own, so only it re-renders. */
export function Clock() {
  const now = useNow();
  return (
    <span className="clock">
      {now === null ? "" : new Date(now).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
    </span>
  );
}

export function GroupHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="group-header">
      <span>{children}</span>
    </h3>
  );
}

function Dates() {
  return (
    <ul className="dates">
      {DATES.map((d) => (
        <li key={d.name}>
          {d.icon === "logo" ? (
            <Image src="/brand/logo.png" alt="" width={816} height={616} />
          ) : (
            <Icon name={d.icon} size={40} />
          )}
          <div>
            <b>{d.name}</b> <small>{d.kind}</small>
            <span>{d.when}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Home ---------- */
export function HomePane({
  go,
  cycleTheme,
  toggleSound,
  sound,
}: {
  go: (a: string) => void;
  cycleTheme: () => void;
  toggleSound: () => void;
  sound: boolean;
}) {
  return (
    <div className="home">
      <div className="home-left">
        <h1 className="title">
          <Image src="/brand/logo.png" alt="" width={816} height={616} className="title-logo" priority />
          {EVENT.name}
        </h1>
        <p className="lead">{EVENT.tagline}</p>
        <p>
          Blah blah blah. Blah blah blah blah. Blah blah blah blah blah. Blah blah Blah
          More info more more information text text lol lol lol 
          More info more more text text lol lol lol blah blah blah.
        </p>
        <p>
        More info more more information text text lol lol lol 
        More info more more text text lol lol lol blah blah blah.
        </p>

        <GroupHeader>Dates</GroupHeader>
        <Dates />

        <div className="actions">
          <button className="vbtn vbtn-default" onClick={() => go("register")}>
            Register now
          </button>
          <button className="vbtn" onClick={() => go("sponsors")}>
            View sponsors
          </button>
          <div className="toolbar">
            <button className="tbtn" onClick={() => go("community")} title="Community">
              <Icon name="globe" size={22} />
            </button>
            <button className="tbtn" onClick={cycleTheme} title="Change theme">
              <Icon name="palette" size={22} />
            </button>
            <button
              className={`tbtn ${sound ? "" : "muted"}`}
              onClick={toggleSound}
              title={sound ? "Mute sounds" : "Unmute sounds"}
              aria-pressed={!sound}
            >
              <Icon name="speaker" size={22} />
            </button>
          </div>
        </div>
      </div>

      <div className="home-right">
        <GroupHeader>Explore</GroupHeader>
        <div className="icon-view">
          {SECTIONS.map((t) => (
            <button key={t.id} className="item" onClick={() => go(t.id)}>
              <Icon name={t.icon} size={72} />
              <b>{t.label}</b>
              <small>{t.sub}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Register ---------- */
export function RegisterPane({ go }: { go: (a: string) => void }) {
  return (
    <div className="pane-inner prose">
      <p className="lead">Free to join, and beginners are welcome.</p>
      <p>Come with a team of up to 4, or come solo and we&rsquo;ll help you find one.</p>
      <GroupHeader>Dates</GroupHeader>
      <Dates />
      <button className="vbtn vbtn-default" onClick={() => go("signup")}>
        Sign up
      </button>
    </div>
  );
}

/* ---------- Community ---------- */
export function CommunityPane({ go }: { go: (a: string) => void }) {
  return (
    <div className="pane-inner prose">
      <p className="lead">Come say hi before the event.</p>
      <p>Our Discord is the place to meet other hackers, find teammates, ask questions and hear news first.</p>
      <button className="vbtn vbtn-default" onClick={() => go("discord")}>
        Join the Discord
      </button>
    </div>
  );
}

/* ---------- Sponsors ---------- */
const SLOT_ICON = { lg: 88, md: 72, sm: 56 };

export function SponsorsPane({ go }: { go: (a: string) => void }) {
  return (
    <div className="pane-inner">
      {SPONSORS.map(({ tier, size, sponsors }) => (
        <section key={tier}>
          <GroupHeader>{tier}</GroupHeader>
          <div className="icon-view icon-view-wide">
            {sponsors.map((s) => (
              <a key={s.name} className="item" href={s.url} target="_blank" rel="noopener noreferrer">
                <Image src={s.logo} alt="" width={240} height={96} unoptimized className={`sponsor-logo ${size}`} />
                <b>{s.name}</b>
              </a>
            ))}
            {sponsors.length === 0 && (
              <button className="item" onClick={() => go("sponsor")}>
                <Icon name="star" size={SLOT_ICON[size]} />
                <b>Your logo here</b>
                <small>Open spot</small>
              </button>
            )}
          </div>
        </section>
      ))}
      <div className="sponsor-cta">
        <p>Want to help students build something great?</p>
        <button className="vbtn vbtn-default" onClick={() => go("sponsor")}>
          Become a sponsor
        </button>
      </div>
    </div>
  );
}

/* ---------- Schedule: Explorer "Details" list view ---------- */
export function SchedulePane() {
  const days = Object.keys(SCHEDULE);
  const [day, setDay] = useState(days[0]);
  return (
    <div className="pane-inner">
      <div className="toolbar toolbar-row" role="tablist">
        {days.map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={d === day}
            className={`tbtn tbtn-text ${d === day ? "pressed" : ""}`}
            onClick={() => {
              blip("click");
              setDay(d);
            }}
          >
            <Icon name="calendar" size={18} />
            {d}
          </button>
        ))}
      </div>
      <div className="listview" role="table">
        <div className="lv-head" role="row">
          <span role="columnheader">Time</span>
          <span role="columnheader">Event</span>
        </div>
        {SCHEDULE[day].map((e) => (
          <div className="lv-row" role="row" key={day + e.time + e.title}>
            <span role="cell" className="lv-time">
              <Icon name={e.icon} size={20} />
              {e.time}
            </span>
            <span role="cell">{e.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Prizes ---------- */
export function PrizesPane() {
  return (
    <div className="pane-inner">
      <GroupHeader>Overall</GroupHeader>
      <div className="icon-view icon-view-wide">
        {PRIZES.map((p, i) => (
          <div key={p.place} className={`item static prize-${i + 1}`}>
            <Icon name="trophy" size={i === 0 ? 96 : 80} />
            <b>
              {p.place}: {p.title}
            </b>
            <small>{p.reward}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- FAQ: Vista-style expanders ---------- */
export function FaqPane() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="pane-inner">
      <GroupHeader>Frequently asked questions</GroupHeader>
      <div className="faq">
        {FAQ.map((f, i) => (
          <div key={f.q} className={`faq-item ${open === i ? "open" : ""}`}>
            <button
              aria-expanded={open === i}
              onClick={() => {
                blip("click");
                setOpen(open === i ? null : i);
              }}
            >
              <span className="expander" aria-hidden />
              {f.q}
            </button>
            <div className="faq-a">
              <p>{f.a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
