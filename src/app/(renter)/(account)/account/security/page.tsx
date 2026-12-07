import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { LoginSecurityCard, logOut } from "@/features/auth";
import { CloseRenterAccountCard, RenterPasswordSettings } from "@/features/renters";

export const metadata: Metadata = {
  title: "Login and security",
};

export default function SecuritySettingsPage() {
  return (
    <SettingsSection title="Login and security" description="Your password, a second step at login, and your account.">
      <RenterPasswordSettings />
      <LoginSecurityCard returnTo="/account/security" />
      <CloseRenterAccountCard logOut={logOut} />
    </SettingsSection>
  );
}
