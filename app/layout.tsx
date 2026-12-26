import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { CommandPalette } from "@/components/layout/CommandPalette";
import { Footer } from "@/components/layout/Footer";
import { Hud } from "@/components/layout/Hud";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { site } from "@/data/site";
import { getProjects, projectTypeLabels } from "@/lib/content";
import "@/styles/globals.css";

// One family for everything: wide and black for the name and titles, normal width to read.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.fullName}, ${site.role.toLowerCase()}`,
    template: `%s | ${site.fullName}`,
  },
  description: site.description,
  authors: [{ name: site.fullName, url: site.url }],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: site.fullName,
    title: `${site.fullName}, ${site.role.toLowerCase()}`,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  // Proves to Google Search Console that this site is yours. Keep it here after verifying.
  verification: { google: "g14u4qGg7QO2dm-z2J-_smCkCk4ygKvIIGyLu7LffEI" },
};

export const viewport: Viewport = {
  themeColor: "#3a4e1d",
  colorScheme: "light",
};

// Runs before first paint: opening or refreshing the site plays the intro; coming back with the
// Back button, or from another page of this site, skips it for visitors who have seen it.
const enteredScript = `try{var n=performance.getEntriesByType("navigation")[0],t=n&&n.type;if((t==="back_forward"||(t==="navigate"&&document.referrer.indexOf(location.origin+"/")===0))&&sessionStorage.getItem("rx-entered")==="1")document.documentElement.dataset.entered="1"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const paletteProjects = getProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    typeLabel: projectTypeLabels[p.type],
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: enteredScript }} />
        {/* Without JavaScript there is no way through the gate, so don't show it. */}
        <noscript>
          <style>{`[data-gate]{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <SmoothScroll>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-lime"
          >
            Skip to content
          </a>
          <Hud />
          <main id="main">{children}</main>
          <Footer />
          <CommandPalette projects={paletteProjects} />
        </SmoothScroll>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
