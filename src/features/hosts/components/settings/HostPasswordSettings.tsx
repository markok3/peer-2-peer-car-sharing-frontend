"use client";

import { PasswordSettingsCard } from "@/components/settings/PasswordSettingsCard";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostPasswordSettings } from "../../hooks/useHostLoginSettings";
import { HostLoadError } from "./HostLoadState";

/** Settings → Login and security for hosts: change the password (other devices are signed out). */
export function HostPasswordSettings() {
  const settings = useHostPasswordSettings();
  if (!settings.account) {
    return settings.loadError ? (
      <HostLoadError message={settings.loadError.message} onRetry={settings.reload} />
    ) : (
      <SettingsCardSkeleton rows={3} />
    );
  }
  return <PasswordSettingsCard password={settings.password} />;
}
