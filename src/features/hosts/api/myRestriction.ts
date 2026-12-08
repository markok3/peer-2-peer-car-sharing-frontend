import "server-only";
import { getCurrentAccount } from "@/features/auth";
import type { AccountRestriction } from "@/models/AccountRestriction";
import { getMyHostAccount } from "./hostsApi";

/**
 * The signed-in host's suspension or termination by our team, for the portal's notice and the appeal page; `null`
 * for anyone else, when the account is fine, or when it can't be read (a notice never breaks a page).
 */
export async function getMyHostRestriction(): Promise<AccountRestriction | null> {
  const account = await getCurrentAccount();
  if (account?.kind !== "host") {
    return null;
  }
  const result = await getMyHostAccount();
  return result.ok ? (result.data.restriction ?? null) : null;
}
