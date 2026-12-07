import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { RenterNotificationSettings } from "@/features/renters";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationSettingsPage() {
  return (
    <SettingsSection title="Notifications" description="Choose which emails you get from us.">
      <RenterNotificationSettings />
    </SettingsSection>
  );
}
