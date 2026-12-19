/* Glossy, Aero-style icons drawn as SVG so they stay crisp at any size.
   <IconDefs/> must be rendered once on the page; <Icon name="..."/> uses it. */

export type IconName =
  | "globe"
  | "disc"
  | "buddy"
  | "folder"
  | "trophy"
  | "calendar"
  | "chat"
  | "tools"
  | "question"
  | "heart"
  | "star"
  | "leaf"
  | "code"
  | "palette"
  | "speaker"
  | "home"
  | "fish";

export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <radialGradient id="g-globe" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#bff4ff" />
          <stop offset=".35" stopColor="#3aa8ff" />
          <stop offset=".8" stopColor="#0a4fd1" />
          <stop offset="1" stopColor="#062f8a" />
        </radialGradient>
        <linearGradient id="g-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9ffcf" />
          <stop offset="1" stopColor="#4fc35a" />
        </linearGradient>
        <linearGradient id="g-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="g-disc" cx="50%" cy="50%" r="50%">
          <stop offset=".2" stopColor="#f4f8ff" />
          <stop offset=".55" stopColor="#c9d6e8" />
          <stop offset=".8" stopColor="#e8f1ff" />
          <stop offset="1" stopColor="#9fb3cf" />
        </radialGradient>
        <linearGradient id="g-rainbow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7ad9" stopOpacity=".7" />
          <stop offset=".3" stopColor="#ffe46b" stopOpacity=".6" />
          <stop offset=".55" stopColor="#6bffb8" stopOpacity=".6" />
          <stop offset=".8" stopColor="#6bb8ff" stopOpacity=".7" />
          <stop offset="1" stopColor="#b56bff" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="g-note" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc6ff" />
          <stop offset="1" stopColor="#0b44c4" />
        </linearGradient>
        <radialGradient id="g-buddy" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#c8fff8" />
          <stop offset=".45" stopColor="#2fd0c9" />
          <stop offset="1" stopColor="#077d8f" />
        </radialGradient>
        <linearGradient id="g-folder" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfffe0" stopOpacity=".95" />
          <stop offset="1" stopColor="#3dbb7a" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6b8" />
          <stop offset=".45" stopColor="#ffc928" />
          <stop offset="1" stopColor="#c17a00" />
        </linearGradient>
        <linearGradient id="g-bluebtn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd3ff" />
          <stop offset="1" stopColor="#1462e0" />
        </linearGradient>
        <linearGradient id="g-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c6ff8a" />
          <stop offset="1" stopColor="#2fa83a" />
        </linearGradient>
        <linearGradient id="g-purple" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d5b8ff" />
          <stop offset="1" stopColor="#5a2fd6" />
        </linearGradient>
        <linearGradient id="g-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a8a" />
          <stop offset="1" stopColor="#c4170b" />
        </linearGradient>
        <linearGradient id="g-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a97a8" />
          <stop offset=".5" stopColor="#f3f7fb" />
          <stop offset="1" stopColor="#7d8a9b" />
        </linearGradient>
        <linearGradient id="g-wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe2a8" />
          <stop offset="1" stopColor="#d18b2c" />
        </linearGradient>
        <linearGradient id="g-orange" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd28a" />
          <stop offset="1" stopColor="#ff7a00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const ICONS: Record<IconName, React.ReactNode> = {
  globe: (
    <>
      <circle cx="32" cy="32" r="26" fill="url(#g-globe)" />
      <path
        d="M20 16c5-2 9 1 8 5s-6 3-7 7 4 6 2 10-7 2-9-3-1-13 6-19zm18 2c6 0 11 4 13 9-3 1-5-1-7 1s1 6-2 8-6-1-7-4 1-5-1-7 0-7 4-7zm-2 26c4-1 8 1 9 4-3 4-7 6-11 6 0-4-1-9 2-10z"
        fill="url(#g-land)"
        opacity=".9"
      />
      <ellipse cx="32" cy="32" rx="30" ry="9" fill="none" stroke="#bff6ff" strokeWidth="1.6" opacity=".7" transform="rotate(-25 32 32)" />
      <ellipse cx="28" cy="18" rx="15" ry="8" fill="url(#g-gloss)" opacity=".8" />
    </>
  ),
  disc: (
    <>
      <circle cx="30" cy="34" r="24" fill="url(#g-disc)" />
      <circle cx="30" cy="34" r="24" fill="url(#g-rainbow)" opacity=".7" />
      <circle cx="30" cy="34" r="7" fill="#eef4ff" stroke="#9fb3cf" />
      <circle cx="30" cy="34" r="3" fill="#8aa0c0" />
      <path d="M36 10l18-4v30a6 6 0 1 1-4-5.6V15l-10 2.2V40a6 6 0 1 1-4-5.6z" fill="url(#g-note)" stroke="#0a3a9e" strokeWidth=".8" />
      <path d="M38 12l14-3v4l-14 3z" fill="#fff" opacity=".55" />
    </>
  ),
  buddy: <image href="/brand/people.png" width="64" height="64" />,
  folder: (
    <>
      <path d="M8 16h18l5 6h25v32H8z" fill="url(#g-folder)" stroke="#1f8a55" strokeWidth="1" />
      <path d="M8 26h48v28H8z" fill="#7fe3a8" opacity=".55" />
      <rect x="8" y="26" width="48" height="8" fill="url(#g-gloss)" opacity=".7" />
    </>
  ),
  trophy: (
    <>
      <path d="M18 10h28v10c0 10-6 17-14 17S18 30 18 20z" fill="url(#g-gold)" stroke="#a86400" />
      <path d="M18 14H9c0 9 5 13 10 13M46 14h9c0 9-5 13-10 13" fill="none" stroke="url(#g-gold)" strokeWidth="4" />
      <rect x="28" y="36" width="8" height="10" fill="url(#g-gold)" />
      <rect x="18" y="46" width="28" height="9" rx="2" fill="url(#g-gold)" stroke="#a86400" />
      <path d="M21 12h10v14c-6-2-10-6-10-14z" fill="#fff" opacity=".55" />
    </>
  ),
  calendar: <image href="/brand/calendar.png" x="-2" y="-2" width="68" height="68" />,
  chat: (
    <>
      <path d="M10 14h44a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H30l-12 10v-10h-8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="url(#g-green)" stroke="#1e7d2a" />
      <path d="M12 16h40a5 5 0 0 1 5 5v5H7v-5a5 5 0 0 1 5-5z" fill="url(#g-gloss)" opacity=".65" />
      <circle cx="22" cy="31" r="3" fill="#fff" />
      <circle cx="32" cy="31" r="3" fill="#fff" />
      <circle cx="42" cy="31" r="3" fill="#fff" />
    </>
  ),
  tools: (
    <>
      <path d="M14 50l22-22" stroke="url(#g-steel)" strokeWidth="6" strokeLinecap="round" />
      <path d="M36 28a10 10 0 1 1 12 -14l-7 7 4 4 7-7a10 10 0 0 1-14 12z" fill="url(#g-steel)" stroke="#5f6b7a" />
      <path d="M48 52L24 22" stroke="#d8dee6" strokeWidth="3" />
      <path d="M52 56l-8-10 4-3 8 10a2.5 2.5 0 0 1-4 3z" fill="url(#g-red)" />
      <path d="M8 56l4-10 6 4-6 8z" fill="url(#g-red)" />
    </>
  ),
  question: <image href="/brand/question.png" x="6" y="6" width="52" height="52" />,
  star: <image href="/brand/star.png" width="64" height="64" />,
  heart: <image href="/brand/heart.png" width="64" height="64" />,
  leaf: (
    <>
      <path d="M10 54C10 26 28 10 56 8c0 28-16 46-46 46z" fill="url(#g-green)" stroke="#2a7f22" />
      <path d="M12 52C26 38 38 26 50 14" stroke="#e9ffd2" strokeWidth="2" fill="none" />
      <path d="M18 40c4-16 16-26 34-28-6 4-14 10-22 20z" fill="url(#g-gloss)" opacity=".5" />
    </>
  ),
  code: (
    <>
      <rect x="6" y="8" width="52" height="48" rx="10" fill="url(#g-bluebtn)" stroke="#0b46b0" />
      <path d="M24 22l-10 10 10 10M40 22l10 10-10 10M35 18l-6 28" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="8" y="10" width="48" height="18" rx="8" fill="url(#g-gloss)" opacity=".55" />
    </>
  ),
  palette: (
    <>
      <path d="M32 8C16 8 6 19 6 32s10 24 22 24c5 0 6-3 4-7s0-8 5-8h7c8 0 14-5 14-13C58 17 47 8 32 8z" fill="url(#g-wood)" stroke="#a86a1a" />
      <circle cx="20" cy="26" r="5" fill="#2f7bff" />
      <circle cx="30" cy="18" r="5" fill="#2fd05a" />
      <circle cx="43" cy="20" r="5" fill="#ffcf2f" />
      <circle cx="48" cy="32" r="5" fill="#ff4a4a" />
      <circle cx="17" cy="39" r="4" fill="#b44aff" />
    </>
  ),
  speaker: (
    <>
      <path d="M10 24h10l14-12v40L20 40H10z" fill="url(#g-steel)" stroke="#5f6b7a" />
      <path d="M41 22c5 5 5 15 0 20M47 16c9 9 9 23 0 32" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </>
  ),
  home: (
    <>
      <path d="M8 32L32 10l24 22h-7v22H15V32z" fill="url(#g-orange)" stroke="#b55400" />
      <rect x="27" y="38" width="10" height="16" fill="#fff6e0" />
      <path d="M12 30L32 12l20 18" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
    </>
  ),
  fish: (
    <>
      <path d="M6 32c10-14 28-16 40-6l12-10v32L46 38C34 48 16 46 6 32z" fill="url(#g-orange)" stroke="#b55400" />
      <circle cx="18" cy="29" r="3" fill="#fff" />
      <circle cx="18" cy="29" r="1.5" fill="#222" />
      <path d="M12 26c8-8 22-10 32-2" stroke="#fff" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
};

export function Icon({
  name,
  size = 48,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden
      style={{ overflow: "visible" }}
    >
      {ICONS[name]}
    </svg>
  );
}
