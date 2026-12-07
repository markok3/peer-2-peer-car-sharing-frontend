import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostEarningsOverview } from "@/features/balances";
import { HostPayoutAccountSettings } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Payouts",
};

export default function HostPayoutSettingsPage() {
  return (
    <SettingsSection title="Payouts" description="Where we pay your earnings, and what each trip earned you.">
      <HostPayoutAccountSettings />
      <HostEarningsOverview />
    </SettingsSection>
  );
}
