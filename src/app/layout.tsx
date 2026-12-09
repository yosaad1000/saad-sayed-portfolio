import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Script from "next/script";
import { jsonLd, person } from "@/data/site";
import { bootScript } from "@/lib/boot-script";
import { Effects } from "@/components/Effects";
import { KunaiNav } from "@/components/KunaiNav";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const mincho = localFont({
  src: "../fonts/mincho-subset.woff2",
  variable: "--font-jp",
  display: "swap",
  weight: "400",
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
  themeColor: "#070910",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${geistSans.variable} ${geistMono.variable} ${mincho.variable} antialiased`}
      suppressHydrationWarning
    >
      <body>
        <Script id="intro-boot" strategy="beforeInteractive">
          {bootScript}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip" href="#content">
          Skip to content
        </a>
        <SmoothScroll>
          <KunaiNav />
          <Effects />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
