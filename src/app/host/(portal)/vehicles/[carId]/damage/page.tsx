import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CarClaimsList } from "@/features/claims";
import { CarDamageRegister } from "@/features/inspections";

export const metadata: Metadata = {
  title: "Damage reports",
};

/**
 * The host's damage register of one car (known damage reported by renters, marked as repaired when fixed) and the damage
 * claims filed about it.
 */
export default function VehicleDamagePage({ params }: PageProps<"/host/vehicles/[carId]/damage">) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full max-w-3xl" />}>
      <VehicleDamage params={params} />
    </Suspense>
  );
}

async function VehicleDamage({ params }: Pick<PageProps<"/host/vehicles/[carId]/damage">, "params">) {
  const { carId } = await params;
  return (
    <div className="flex flex-col gap-8">
      <CarDamageRegister listingId={carId} />
      <section aria-labelledby="car-claims" className="flex max-w-3xl flex-col gap-3">
        <h2 id="car-claims" className="text-h4">
          Damage claims
        </h2>
        <CarClaimsList listingId={carId} />
      </section>
    </div>
  );
}
