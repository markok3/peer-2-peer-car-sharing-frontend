import type { Metadata } from "next";
import { Suspense } from "react";
import { DeliverySettings, DeliverySettingsSkeleton } from "@/features/listing";

export const metadata: Metadata = {
  title: "Delivery",
};

/** The host's delivery settings of one car: address delivery within a radius, airport handovers, fees. */
export default function VehicleDeliveryPage({ params }: PageProps<"/host/vehicles/[carId]/delivery">) {
  return (
    <Suspense fallback={<DeliverySettingsSkeleton />}>
      <VehicleDelivery params={params} />
    </Suspense>
  );
}

async function VehicleDelivery({ params }: Pick<PageProps<"/host/vehicles/[carId]/delivery">, "params">) {
  const { carId } = await params;
  return <DeliverySettings listingId={carId} />;
}
