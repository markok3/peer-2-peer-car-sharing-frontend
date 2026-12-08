import { getMyRenterRestriction } from "@/features/renters/server";
import { RestrictedAccountNotice } from "@/features/support";
import { cn } from "@/lib/utils";

/** Under the renter site's header: why a suspended or terminated renter can't book, and where to appeal. */
export async function RenterRestrictionStrip({ fluid = false }: { fluid?: boolean }) {
  const restriction = await getMyRenterRestriction();
  if (!restriction) {
    return null;
  }
  return (
    <div className={cn("mx-auto px-4 pb-3 sm:px-6 lg:px-8", !fluid && "max-w-page")}>
      <RestrictedAccountNotice side="renter" restriction={restriction} />
    </div>
  );
}
