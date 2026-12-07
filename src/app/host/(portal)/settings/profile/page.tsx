import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostProfileSettings } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Profile",
};

export default function HostProfileSettingsPage() {
  return (
    <SettingsSection title="Profile" description="What guests see about you, and how we reach you.">
      <HostProfileSettings />
    </SettingsSection>
  );
}
