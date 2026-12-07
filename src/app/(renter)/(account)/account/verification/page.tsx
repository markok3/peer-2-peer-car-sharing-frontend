import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { LicenseCheckCard } from "@/features/renters";

export const metadata: Metadata = {
  title: "Driver's license",
};

/**
 * The renter's driver's license, checked automatically by the ID verification provider. The provider sends the renter
 * back here; the card then waits for its decision. A tab of the account settings (see ../layout.tsx).
 */
export default function LicenseVerificationPage() {
  return (
    <SettingsSection title="Driver's license" description="You need a verified license to book a car.">
      <LicenseCheckCard />
    </SettingsSection>
  );
}
