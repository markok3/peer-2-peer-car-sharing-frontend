import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { accountActionPath } from "@/features/auth";
import { HostProfileSettings } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Profile",
};

export default function HostProfileSettingsPage() {
  return (
    <SettingsSection title="Profile" description="What guests see about you, and how we reach you.">
      <HostProfileSettings editNameHref={accountActionPath("profile", "/host/settings/profile")} />
    </SettingsSection>
  );
}
