import type { Metadata } from "next";
import { Suspense } from "react";
import { MileageSettings, MileageSettingsSkeleton } from "@/features/listing";

export const metadata: Metadata = {
  title: "Kilometres",
};

/** The host's kilometre allowance of one car and the fee per extra km (extra mileage v1). */
export default function VehicleMileagePage({ params }: PageProps<"/host/vehicles/[carId]/mileage">) {
  return (
    <Suspense fallback={<MileageSettingsSkeleton />}>
      <VehicleMileage params={params} />
    </Suspense>
  );
}

async function VehicleMileage({ params }: Pick<PageProps<"/host/vehicles/[carId]/mileage">, "params">) {
  const { carId } = await params;
  return <MileageSettings listingId={carId} />;
}
