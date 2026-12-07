import { Badge } from "@/components/ui/badge";
import type { CarDamage } from "../models/CarDamage";
import { formatDamageDate } from "../models/damageDates";
import { DamagePhotos } from "./DamagePhotos";

type KnownDamageItemProps = {
  damage: CarDamage;
  /** Next to the text: a checkbox (damage step) or a button (host). */
  action?: React.ReactNode;
};

/** One damage of a car's register: photos, note, when it was reported and how often it was seen again. */
export function KnownDamageItem({ damage, action }: KnownDamageItemProps) {
  const seen =
    damage.timesSeenAgain > 0
      ? `Seen again by ${damage.timesSeenAgain === 1 ? "1 later renter" : `${damage.timesSeenAgain} later renters`}`
      : null;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-body-sm font-medium">{damage.description ?? "Damage, see the photos"}</p>
          <p className="text-caption text-muted-foreground">
            Reported {formatDamageDate(damage.reportedAt)}
            {damage.reportedAtStage === "CHECK_OUT" ? " at a return" : " at a pick-up"}
            {seen ? ` · ${seen}` : ""}
          </p>
          {damage.status === "REPAIRED" && damage.repairedAt && (
            <Badge variant="success-soft" className="w-fit">
              Repaired {formatDamageDate(damage.repairedAt)}
              {damage.repairNote ? `: ${damage.repairNote}` : ""}
            </Badge>
          )}
        </div>
        {action}
      </div>
      <DamagePhotos
        label="Damage photo"
        photos={damage.photos.map((photo) => ({
          imageId: photo.imageId,
          url: photo.thumbnailUrl,
          largeUrl: photo.largeUrl,
        }))}
      />
    </div>
  );
}
