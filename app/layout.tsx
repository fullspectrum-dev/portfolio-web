import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { IntroScript } from "@/components/cube/IntroScript";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { contact, hero, site, stack } from "@/content/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const title = `${site.person} — ${site.role} | ${site.name}`;
const description = `${site.person}, ${site.role}. ${hero.lead}`;

// Share pictures and canonical links need a full address, so they wait for `site.url`.
const picture = site.url
  ? [{ url: "/images/og.jpg", width: 1200, height: 630, alt: site.portrait.alt }]
  : undefined;

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: site.person }],
  icons: { icon: "/brand/favicon.svg", apple: "/brand/app-icon-1024.png" },
  openGraph: { type: "website", siteName: site.name, title, description, images: picture },
  twitter: { card: "summary_large_image", title, description, images: picture },
  ...(site.url && { metadataBase: new URL(site.url), alternates: { canonical: "/" } }),
};

export const viewport: Viewport = { themeColor: "#0d0d0b" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.person,
  jobTitle: site.role,
  email: `mailto:${contact.email}`,
  ...(site.url && { url: site.url }),
  sameAs: [contact.linkedin, contact.github, contact.leetcode, contact.geeksforgeeks],
  knowsAbout: stack.rows.flatMap((row) => row.items),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The first script marks <html> before React starts.
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <IntroScript />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
