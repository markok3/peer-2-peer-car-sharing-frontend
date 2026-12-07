import { SettingsNav } from "@/components/settings/SettingsNav";

const TABS = [
  { href: "/host/settings/profile", label: "Profile" },
  { href: "/host/settings/security", label: "Login and security" },
  { href: "/host/settings/notifications", label: "Notifications" },
  { href: "/host/settings/payouts", label: "Payouts" },
] as const;

/** The host's settings inside the portal: one page per tab under /host/settings. */
export default function HostSettingsLayout({ children }: LayoutProps<"/host/settings">) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-h2">Settings</h1>
        <SettingsNav items={TABS} label="Settings" />
      </div>
      {children}
    </div>
  );
}
