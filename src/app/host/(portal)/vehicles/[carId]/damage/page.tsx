import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CarDamageRegister } from "@/features/inspections";

export const metadata: Metadata = {
  title: "Damage reports",
};

/**
 * The host's damage register of one car (known damage reported by renters, marked as repaired when fixed). Damage
 * claims are shown only on the trip they belong to.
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
  return <CarDamageRegister listingId={carId} />;
}
