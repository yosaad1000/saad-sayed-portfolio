import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Caveat } from "next/font/google";
import { jsonLd, person } from "@/data/site";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-letter",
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
  themeColor: "#2a2118",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={caveat.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip" href="#content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
