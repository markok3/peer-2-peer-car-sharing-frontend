import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { RenterProfileSettings } from "@/features/renters";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfileSettingsPage() {
  return (
    <SettingsSection title="Profile" description="Your name and how we reach you.">
      <RenterProfileSettings />
    </SettingsSection>
  );
}
