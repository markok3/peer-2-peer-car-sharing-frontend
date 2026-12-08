import Link from "next/link";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { formatClaimDay, formatClaimMoney } from "../models/claimFormat";
import { claimPath, type ClaimSide } from "../models/ClaimSide";
import type { ClaimSummary } from "../models/ClaimSummary";
import { ClaimStatusBadge } from "./ClaimStatusBadge";

/** One claim in a list: the car, the other side, what is claimed (and owed), its status. */
export function ClaimListItem({ claim, side }: { claim: ClaimSummary; side: ClaimSide }) {
  const other = side === "host" ? claim.renterName : claim.hostName;
  const owed =
    claim.owedAmount !== null && claim.owedAmount !== claim.claimedAmount
      ? ` · ${formatClaimMoney(claim.owedAmount, claim.currency)} owed`
      : "";
  return (
    <Item asChild variant="outline" className="hover:bg-muted/50">
      <Link href={claimPath(side, claim.id)}>
        <ItemContent className="min-w-0">
          <ItemTitle className="min-w-0">
            <span className="truncate">{claim.carName ?? "Car"}</span>
          </ItemTitle>
          <ItemDescription className="truncate">
            {formatClaimMoney(claim.claimedAmount, claim.currency)} claimed
            {side === "host" ? ` from ${other}` : ` by ${other}`}
            {owed}
          </ItemDescription>
          <p className="text-caption text-muted-foreground">
            Trip ended {formatClaimDay(claim.tripEndDate)} · {claim.itemCount}{" "}
            {claim.itemCount === 1 ? "item" : "items"}
          </p>
        </ItemContent>
        <ItemActions>
          <ClaimStatusBadge status={claim.status} side={side} />
        </ItemActions>
      </Link>
    </Item>
  );
}
