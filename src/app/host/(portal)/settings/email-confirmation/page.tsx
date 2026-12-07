import { Suspense } from "react";
import type { Metadata } from "next";
import { EmailConfirmationSkeleton } from "@/components/settings/EmailConfirmationView";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HostEmailConfirmation } from "@/features/hosts";

export const metadata: Metadata = {
  title: "Confirm your email",
};

/** Reads the link's token (per request), so it renders inside the page's <Suspense>. */
async function ConfirmWithToken({ searchParams }: PageProps<"/host/settings/email-confirmation">) {
  const { token } = await searchParams;
  return <HostEmailConfirmation token={typeof token === "string" ? token : ""} />;
}

/** Opened from the link emailed to a new address: confirms the host's email change (host login, src/proxy.ts). */
export default function HostEmailConfirmationPage(props: PageProps<"/host/settings/email-confirmation">) {
  return (
    <SettingsSection title="Confirm your email" description="Switching your account to your new email.">
      <Suspense fallback={<EmailConfirmationSkeleton />}>
        <ConfirmWithToken {...props} />
      </Suspense>
    </SettingsSection>
  );
}
