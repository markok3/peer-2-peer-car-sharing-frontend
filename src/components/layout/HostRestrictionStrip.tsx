import { getMyHostRestriction } from "@/features/hosts/server";
import { RestrictedAccountNotice } from "@/features/support";

/** At the top of every host portal page: why a suspended or terminated host can't list, and where to appeal. */
export async function HostRestrictionStrip() {
  const restriction = await getMyHostRestriction();
  return restriction ? <RestrictedAccountNotice side="host" restriction={restriction} /> : null;
}
