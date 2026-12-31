import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Doto, Geist_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import { jsonLd, person } from "@/data/site";
import { SiteHeader } from "@/components/SiteHeader";
import { CommandMenu } from "@/components/CommandMenu";
import { Motion } from "@/components/Motion";
import "./globals.css";

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const dots = Doto({
  subsets: ["latin"],
  variable: "--font-dots",
  display: "swap",
  axes: ["ROND"],
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Saad Sayed — AI Engineer",
    template: "%s — Saad Sayed",
  },
  description: person.description,
  authors: [{ name: person.name }],
};

export const viewport: Viewport = {
  themeColor: "#efeeea",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${dots.variable} ${mono.variable}`}
    >
      <body>
        <Motion />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <CommandMenu />
        {children}
      </body>
    </html>
  );
}
