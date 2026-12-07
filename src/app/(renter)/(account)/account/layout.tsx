import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SettingsNav } from "@/components/settings/SettingsNav";

const TABS = [
  { href: "/account/profile", label: "Profile" },
  { href: "/account/verification", label: "Driver's license" },
  { href: "/account/security", label: "Login and security" },
  { href: "/account/notifications", label: "Notifications" },
  { href: "/account/payment-methods", label: "Payments" },
] as const;

/** The renter's account settings: one page per tab under /account (renter login, see src/proxy.ts). */
export default function AccountSettingsLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16 sm:px-6">
        <div className="flex flex-col gap-4">
          <h1 className="text-h2">Account settings</h1>
          <SettingsNav items={TABS} label="Account settings" />
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
