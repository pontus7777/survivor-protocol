import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemBrowser } from "@/components/item-browser";
import { PageTitle } from "@/components/page-title";
import { getItems } from "@/lib/data";

export const metadata: Metadata = { title: "Items" };

export default async function ItemsPage() {
  const items = await getItems();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Items">
        Every item and piece of equipment. Turn off the expansions you don&apos;t own to see only what can drop
        for you.
      </PageTitle>
      <Suspense fallback={<p className="text-mute">Loading items…</p>}>
        <ItemBrowser items={items} />
      </Suspense>
    </div>
  );
}
