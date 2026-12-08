import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatClaimMoment, formatClaimMoney } from "../models/claimFormat";
import type { DamageClaim } from "../models/DamageClaim";
import { ClaimPhotos } from "./ClaimPhotos";

/** What the host claims for, item by item: the estimate, their photos and the damage reported at the return. */
export function ClaimItemsCard({ claim }: { claim: DamageClaim }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>What is claimed</CardTitle>
        <CardDescription>
          {claim.items.length === 1 ? "1 item" : `${claim.items.length} items`},{" "}
          {formatClaimMoney(claim.claimedAmount, claim.currency)} in all
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {claim.items.map((item, index) => (
          <div key={index} className="flex flex-col gap-3">
            {index > 0 && <Separator />}
            <div className="flex items-start justify-between gap-4">
              <p className="text-body-sm whitespace-pre-wrap wrap-anywhere">{item.description}</p>
              <span className="shrink-0 font-medium tabular-nums">
                {formatClaimMoney(item.estimate, claim.currency)}
              </span>
            </div>
            <ClaimPhotos
              label="Host's photo"
              photos={item.photos.map((photo) => ({
                key: photo.imageId,
                url: photo.thumbnailUrl,
                largeUrl: photo.largeUrl,
                rejected: photo.status === "REJECTED",
              }))}
            />
            {item.damages.map((damage) => (
              <div key={damage.damageId} className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
                <p className="text-caption text-muted-foreground">
                  Found in the {damage.stage === "CHECK_OUT" ? "return" : "pick-up"} inspection,{" "}
                  {formatClaimMoment(damage.reportedAt)}
                </p>
                {damage.description && <p className="text-body-sm">{damage.description}</p>}
                <ClaimPhotos
                  label="Reported damage photo"
                  photos={damage.photos.map((photo) => ({
                    key: photo.thumbnailUrl,
                    url: photo.thumbnailUrl,
                    largeUrl: photo.largeUrl,
                  }))}
                />
              </div>
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
