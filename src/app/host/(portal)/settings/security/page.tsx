import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { LoginSecurityCard, logOut } from "@/features/auth";
import { CloseHostAccountCard, HostPasswordSettings } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Login and security",
};

export default function HostSecuritySettingsPage() {
  return (
    <SettingsSection title="Login and security" description="Your password, a second step at login, and your account.">
      <HostPasswordSettings />
      <LoginSecurityCard returnTo="/host/settings/security" />
      <CloseHostAccountCard logOut={logOut} />
    </SettingsSection>
  );
}
