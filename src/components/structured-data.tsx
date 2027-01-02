import { site } from "@/config/site";

/** Facts for search engines, in the schema.org format. Nothing shows on the page. */
function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // A "<" in a name could otherwise end the script early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** Tells Google what to call the site in results. Goes on the front page only. */
export const SiteNameData = () => (
  <StructuredData data={{ "@type": "WebSite", name: site.name, url: `${site.url}/` }} />
);

/** Lets a result show "Items › Ukulele" in place of the address. */
export function BreadcrumbData({ section, href, page }: { section: string; href: string; page: string }) {
  return (
    <StructuredData
      data={{
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: section, item: `${site.url}${href}` },
          { "@type": "ListItem", position: 2, name: page },
        ],
      }}
    />
  );
}
