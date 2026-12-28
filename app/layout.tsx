import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hind } from "next/font/google";
import { Footer } from "@/components/shared/Footer";
import { Header } from "@/components/shared/Header";
import { StructuredData } from "@/components/shared/StructuredData";
import { site } from "@/content/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Only Latin is preloaded. The Hindi letters load when someone types them.
const hind = Hind({
  variable: "--font-hind",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: "/brand/app-icon.svg", apple: "/brand/app-icon-1024.png" },
};

export const viewport: Viewport = { themeColor: "#101329" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${hind.variable}`}>
      <body>
        <a href="#main" className="btn fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <StructuredData />
      </body>
    </html>
  );
}
