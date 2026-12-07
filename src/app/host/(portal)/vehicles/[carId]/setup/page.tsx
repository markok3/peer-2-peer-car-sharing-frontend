import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingWizard, ListingWizardSkeleton } from "@/features/listing";

export const metadata: Metadata = {
  title: "List your car",
};

/** "List your car" for one listing; ?step= opens a step, without it the wizard resumes where the host stopped. */
export default function VehicleSetupPage({ params }: PageProps<"/host/vehicles/[carId]/setup">) {
  return (
    <Suspense fallback={<ListingWizardSkeleton />}>
      <VehicleSetup params={params} />
    </Suspense>
  );
}

async function VehicleSetup({ params }: Pick<PageProps<"/host/vehicles/[carId]/setup">, "params">) {
  const { carId } = await params;
  return <ListingWizard listingId={carId} />;
}
