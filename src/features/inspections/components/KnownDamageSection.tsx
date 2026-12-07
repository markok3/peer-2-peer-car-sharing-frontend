"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useKnownDamage } from "../hooks/useKnownDamage";
import { KnownDamageItem } from "./KnownDamageItem";

/**
 * The car page's "Known damage": what earlier renters reported in their check-ins and check-outs and the host has
 * not repaired, so renters know before they book.
 */
export function KnownDamageSection({ listingId }: { listingId: string }) {
  const damage = useKnownDamage(listingId);

  return (
    <section className="flex flex-col gap-4">
      <Separator />
      <h2 className="text-h4">Known damage</h2>
      {damage === null ? (
        <Skeleton className="h-16 w-full" />
      ) : damage.length === 0 ? (
        <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-success" /> No damage reported by earlier renters.
        </p>
      ) : (
        <>
          <p className="flex items-start gap-2 text-body-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
            Reported by earlier renters at pick-up or return. You won&apos;t be held responsible for it.
          </p>
          <ul className="flex flex-col gap-5">
            {damage.map((item) => (
              <li key={item.id}>
                <KnownDamageItem damage={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
