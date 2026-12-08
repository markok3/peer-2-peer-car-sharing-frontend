import type { Metadata } from "next";
import { Suspense } from "react";
import { SecurityDepositSettings, SecurityDepositSettingsSkeleton } from "@/features/listing";

export const metadata: Metadata = {
  title: "Security deposit",
};

/** The host's security deposit of one car: on or off, and how much renters hold on their card (security deposit v1). */
export default function VehicleDepositPage({ params }: PageProps<"/host/vehicles/[carId]/deposit">) {
  return (
    <Suspense fallback={<SecurityDepositSettingsSkeleton />}>
      <VehicleDeposit params={params} />
    </Suspense>
  );
}

async function VehicleDeposit({ params }: Pick<PageProps<"/host/vehicles/[carId]/deposit">, "params">) {
  const { carId } = await params;
  return <SecurityDepositSettings listingId={carId} />;
}
