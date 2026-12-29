import "@fontsource/squada-one/latin-400.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "./globals.css";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteSearch } from "@/components/site-search";
import { site } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Risk of Rain 2 Items, Survivors and Stats | ${site.name}`, template: `%s | ${site.name}` },
  description: site.description,
  // "./" is the page's own address without filters, so every filtered view counts as one page.
  alternates: { canonical: "./" },
  // The preview's title and description come from each page.
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <SiteSearch />
        <Analytics />
      </body>
    </html>
  );
}
