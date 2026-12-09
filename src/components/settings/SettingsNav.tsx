"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useScrollActiveTabIntoView } from "@/hooks/useScrollActiveTabIntoView";

export type SettingsNavItem = { href: string; label: string };

/**
 * The tabs of a settings area. Each tab is its own page (deep links such as /account/payment-methods keep working),
 * so the tabs are links and the active one follows the URL. On phones the row scrolls sideways and opens scrolled to
 * the active tab.
 */
export function SettingsNav({ items, label }: { items: readonly SettingsNavItem[]; label: string }) {
  const pathname = usePathname();
  const active = items.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.href;
  const rowRef = useScrollActiveTabIntoView<HTMLDivElement>(active);
  return (
    <Tabs ref={rowRef} value={active ?? ""} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <TabsList variant="line" aria-label={label}>
        {items.map((item) => (
          <TabsTrigger key={item.href} value={item.href} asChild>
            <Link href={item.href}>{item.label}</Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
