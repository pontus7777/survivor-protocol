import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-panel">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 text-mute sm:px-6 md:grid-cols-2 md:gap-12">
        <p>
          {site.name} is an unofficial fan project. It is not affiliated with or endorsed by Gearbox,
          2K or Hopoo Games. Risk of Rain 2 and its names belong to their owners.
        </p>
        <p>
          Item and survivor facts are checked against the{" "}
          <a className="text-ink underline underline-offset-4" href="https://riskofrain2.wiki.gg/">
            Risk of Rain 2 Wiki
          </a>
          . The symbols on this site are stand-ins, not the game&apos;s artwork.
        </p>
      </div>
    </footer>
  );
}
