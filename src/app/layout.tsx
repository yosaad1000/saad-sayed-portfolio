import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Dela_Gothic_One, Geist } from "next/font/google";
import { jsonLd, person } from "@/data/site";
import { InkMotion } from "@/components/InkMotion";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const display = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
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
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${geist.variable}`}>
      <body>
        <InkMotion />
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
        {children}
      </body>
    </html>
  );
}
