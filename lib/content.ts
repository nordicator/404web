import type { IconName } from "@/components/Icons";

/* ✏️ Edit everything event-specific here. */
export const EVENT = {
  name: "Hack404",
  tagline: "Error 404: boring project not found.",
  registerUrl: "", // leave empty to show a "coming soon" bubble
  discordUrl: "",
  sponsorEmail: "", // where "Become a sponsor" sends people; empty shows a "coming soon" bubble
};

/* Shown on the home tab. `icon: "logo"` uses the Hack404 logo. */
export const DATES: { name: string; kind: string; when: string; icon: IconName | "logo" }[] = [
  { name: "Hack4ALL", kind: "Virtual Hackathon", when: "Friday, March 5 to Sunday, March 7, 2027", icon: "globe" },
  { name: "Hack404", kind: "Main Event", when: "Friday, July 2 to Sunday, July 4, 2027", icon: "logo" },
];

export type Tab = { id: string; label: string; icon: IconName };
export const TABS: Tab[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "sponsors", label: "Sponsors", icon: "star" },
  { id: "schedule", label: "Schedule", icon: "calendar" },
  { id: "prizes", label: "Prizes", icon: "trophy" },
  { id: "faq", label: "FAQ", icon: "question" },
];

export const HOME_TILES: { label: string; sub: string; icon: IconName; action: string }[] = [
  { label: "Register", sub: "Free! Grab a spot", icon: "buddy", action: "register" },
  { label: "Sponsors", sub: "Who makes it happen", icon: "star", action: "sponsors" },
  { label: "Prizes", sub: "Shiny loot", icon: "trophy", action: "prizes" },
  { label: "Schedule", sub: "The full weekend", icon: "calendar", action: "schedule" },
  { label: "FAQ", sub: "Got questions?", icon: "question", action: "faq" },
  { label: "Community", sub: "Come say hi", icon: "chat", action: "discord" },
];

/* Put logos in public/sponsors/ and add a line to the right tier, for example:
   { name: "Acme", logo: "/sponsors/acme.svg", url: "https://acme.com" }
   A tier with no sponsors yet shows a "Your logo here" spot. */
export type Sponsor = { name: string; logo: string; url: string };
export const SPONSORS: { tier: string; size: "lg" | "md" | "sm"; sponsors: Sponsor[] }[] = [
  { tier: "Gold", size: "lg", sponsors: [] },
  { tier: "Silver", size: "md", sponsors: [] },
  { tier: "Bronze", size: "sm", sponsors: [] },
];

export const SCHEDULE: Record<string, { time: string; title: string; icon: IconName }[]> = {
  "Day 1": [
    { time: "9:00 AM", title: "Check-in and breakfast", icon: "buddy" },
    { time: "10:00 AM", title: "Opening ceremony", icon: "heart" },
    { time: "11:00 AM", title: "Hacking begins!", icon: "code" },
    { time: "1:00 PM", title: "Lunch", icon: "fish" },
    { time: "3:00 PM", title: "Workshop: Glossy UI 101", icon: "palette" },
    { time: "7:00 PM", title: "Dinner", icon: "fish" },
    { time: "11:00 PM", title: "Midnight mini-game", icon: "disc" },
  ],
  "Day 2": [
    { time: "8:00 AM", title: "Breakfast", icon: "fish" },
    { time: "11:00 AM", title: "Hacking ends, submit!", icon: "folder" },
    { time: "11:30 AM", title: "Demos and judging", icon: "globe" },
    { time: "2:00 PM", title: "Closing ceremony and prizes", icon: "trophy" },
  ],
};

export const PRIZES = [
  { place: "1st", title: "Grand Prize", reward: "TBA", hue: 0 },
  { place: "2nd", title: "Runner Up", reward: "TBA", hue: 180 },
  { place: "3rd", title: "Third Place", reward: "TBA", hue: -25 },
];

export const FAQ = [
  { q: "Who can come?", a: "Anyone curious about building things: first-timers, veterans, designers, coders, artists. Everyone's welcome." },
  { q: "How much does it cost?", a: "Nothing! Food, drinks, swag and Wi-Fi are on us." },
  { q: "Do I need a team?", a: "Teams can be up to 4 people. Don't have one? We'll help you find one at the start." },
  { q: "What should I bring?", a: "A laptop, a charger, a sleeping bag if you're staying overnight, and a good attitude." },
  { q: "I've never hacked before…", a: "Perfect. There will be workshops, mentors and plenty of help. Hack404 is beginner-friendly." },
];
