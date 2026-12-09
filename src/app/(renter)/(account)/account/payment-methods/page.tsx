import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { MileageChargesCard, PaymentMethodsCard, TripPaymentsCard } from "@/features/payments";

export const metadata: Metadata = {
  title: "Payments",
};

export default function PaymentSettingsPage() {
  return (
    <SettingsSection title="Payments" description="The cards you pay for trips with, and what you paid.">
      <PaymentMethodsCard />
      <TripPaymentsCard />
      <MileageChargesCard />
    </SettingsSection>
  );
}
