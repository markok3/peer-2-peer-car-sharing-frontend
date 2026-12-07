"use client";

import { EmailConfirmationView } from "@/components/settings/EmailConfirmationView";
import { useHostEmailConfirmation } from "../../hooks/useHostLoginSettings";

/** Opened from the confirmation link: switches the host's account to the new email and says how it went. */
export function HostEmailConfirmation({ token }: { token: string }) {
  const state = useHostEmailConfirmation(token);
  return <EmailConfirmationView state={state} backHref="/host/settings/profile" />;
}
