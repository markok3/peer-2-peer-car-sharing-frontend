"use client";

import { PasswordSettingsCard } from "@/components/settings/PasswordSettingsCard";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useRenterPasswordSettings } from "../../hooks/useRenterLoginSettings";

/** Settings → Login and security for renters: change the password (other devices are signed out). */
export function RenterPasswordSettings() {
  const settings = useRenterPasswordSettings();
  if (!settings.account && !settings.error) {
    return <SettingsCardSkeleton rows={3} />;
  }
  return <PasswordSettingsCard password={settings.password} />;
}
