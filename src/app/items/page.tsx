import type { Metadata } from "next";
import { Suspense } from "react";
import { Browser, ItemBrowser } from "@/components/item-browser";
import { PageTitle } from "@/components/page-title";
import { getItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Item List: All Items and Equipment",
  description:
    "Every Risk of Rain 2 (RoR2) item and piece of equipment, with effects and stacking. Filter by rarity, type and the expansions you own.",
};

export default async function ItemsPage() {
  const items = await getItems();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Items">
        Every item and piece of equipment. Turn off the expansions you don&apos;t own to see only what can drop
        for you.
      </PageTitle>
      <Suspense fallback={<Browser items={items} />}>
        <ItemBrowser items={items} />
      </Suspense>
    </div>
  );
}
