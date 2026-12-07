import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostEarningsOverview, HostPayoutsCard, PayoutAccountSetup } from "@/features/balances";

export const metadata: Metadata = {
  title: "Payouts",
};

export default function HostPayoutSettingsPage() {
  return (
    <SettingsSection title="Payouts" description="Where we send your earnings, what each trip earned and what we paid out.">
      <PayoutAccountSetup showDeposits />
      <HostEarningsOverview />
      <HostPayoutsCard />
    </SettingsSection>
  );
}
