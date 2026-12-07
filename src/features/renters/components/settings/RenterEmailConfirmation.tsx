"use client";

import { EmailConfirmationView } from "@/components/settings/EmailConfirmationView";
import { useRenterEmailConfirmation } from "../../hooks/useRenterLoginSettings";

/** Opened from the confirmation link: switches the renter's account to the new email and says how it went. */
export function RenterEmailConfirmation({ token }: { token: string }) {
  const state = useRenterEmailConfirmation(token);
  return <EmailConfirmationView state={state} backHref="/account/profile" />;
}
