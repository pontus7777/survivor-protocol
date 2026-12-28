import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/page-top";
import { getSurvivors } from "@/lib/data";
import { expansions } from "@/lib/game";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Survivors: Stats, Skills and Loadouts",
  description:
    "Pick any Risk of Rain 2 (RoR2) survivor and see their stats from level 1 to 30, every skill and variant, skins and unlocks.",
};

export default async function SurvivorsPage() {
  const survivors = await getSurvivors();
  return (
    <>
      <PageTop />
      <section>
        <h2 className="text-4xl">Compare survivors</h2>
        <p className="mt-2 mb-5 text-lg text-mute">Base stats at level 1.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-xl text-left">
            <thead className="font-label text-base text-mute">
              <tr className="border-b border-line">
                {["Survivor", "Health", "Damage", "Armor", "Regen", "Speed"].map((h) => (
                  <th key={h} className="py-2 pr-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {survivors.map((s) => (
                <tr key={s.slug} className="border-b border-line tabular-nums">
                  <th scope="row" className="pr-4 font-label text-lg font-medium">
                    <Link
                      href={`/survivors/${s.slug}`}
                      className="flex min-h-11 items-center hover:underline"
                      style={{ color: expansions[s.expansion].color }}
                    >
                      {s.name}
                    </Link>
                  </th>
                  {[s.health, s.damage, s.armor, `${s.regen} hp/s`, `${s.speed} m/s`].map((v, i) => (
                    <td key={i} className="pr-4">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
