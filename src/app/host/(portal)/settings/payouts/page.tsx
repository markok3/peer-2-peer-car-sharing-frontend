import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostPayoutAccountSettings } from "@/features/hosts";
import { HostPayoutsCard } from "@/features/payments";

export const metadata: Metadata = {
  title: "Payouts",
};

export default function HostPayoutSettingsPage() {
  return (
    <SettingsSection title="Payouts" description="Where we pay your earnings, and what we have paid.">
      <HostPayoutAccountSettings />
      <HostPayoutsCard />
    </SettingsSection>
  );
}
