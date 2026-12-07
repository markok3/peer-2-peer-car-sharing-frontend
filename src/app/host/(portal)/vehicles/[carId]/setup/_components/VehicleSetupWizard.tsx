"use client";

import { MobileNumberStep, PayoutStep, ProfilePhotoStep, useHostAccount } from "@/features/hosts";
import { ListingWizard } from "@/features/listing";

/** The host's own steps of "List your car", owned by the hosts feature. */
const hostSteps = {
  "profile-photo": ProfilePhotoStep,
  "mobile-number": MobileNumberStep,
  payout: PayoutStep,
};

/**
 * Where "List your car" meets the host's account: the listing feature's wizard with the hosts feature's account and
 * steps plugged in. The two features never import each other for this.
 */
export function VehicleSetupWizard({ listingId }: { listingId: string }) {
  const host = useHostAccount();
  return <ListingWizard listingId={listingId} host={host} hostSteps={hostSteps} />;
}
