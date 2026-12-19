import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Selawik: Microsoft's open-source (OFL) metric-compatible stand-in for Segoe UI.
// Windows visitors get real Segoe UI first via the font stack in globals.css.
const selawik = localFont({
  variable: "--font-aero",
  display: "swap",
  src: [
    { path: "./fonts/selawkl.woff2", weight: "300" },
    { path: "./fonts/selawksl.woff2", weight: "350" },
    { path: "./fonts/selawk.woff2", weight: "400" },
    { path: "./fonts/selawksb.woff2", weight: "600" },
    { path: "./fonts/selawkb.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "Hack404",
  description: "Error 404: boring project not found. A Frutiger Aero hackathon.",
};

export const viewport: Viewport = {
  themeColor: "#0b4fd6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={selawik.variable}>
      <body data-theme="aqua">{children}</body>
    </html>
  );
}
