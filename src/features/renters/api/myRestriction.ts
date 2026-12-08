import "server-only";
import { getCurrentAccount } from "@/features/auth";
import type { AccountRestriction } from "@/models/AccountRestriction";
import { getMyRenterAccount } from "./rentersApi";

/**
 * The signed-in renter's suspension or termination by our team, for the notice on every page and the appeal page;
 * `null` for anyone else, when the account is fine, or when it can't be read (a notice never breaks a page).
 */
export async function getMyRenterRestriction(): Promise<AccountRestriction | null> {
  const account = await getCurrentAccount();
  if (account?.kind !== "renter") {
    return null;
  }
  const result = await getMyRenterAccount();
  return result.ok ? (result.data.restriction ?? null) : null;
}
