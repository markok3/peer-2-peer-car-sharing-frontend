import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostNotificationSettings } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function HostNotificationSettingsPage() {
  return (
    <SettingsSection title="Notifications" description="Choose which emails and text messages you get from us.">
      <HostNotificationSettings />
    </SettingsSection>
  );
}
