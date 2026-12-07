"use client";

import { Fuel, Gauge, Navigation, Pencil, ShieldAlert, ShieldCheck } from "lucide-react";
import { PickupSpotMap } from "@/components/location/PickupSpotMap";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { mapConfig } from "@/config/map";
import { directionsUrl } from "@/lib/maps/places";
import { useKnownDamage } from "../hooks/useKnownDamage";
import { dashboardSpot, exteriorSpots, fuelLabel, interiorSpots, parkingPhotoSpot } from "../models/inspectionGuide";
import type { TripInspection } from "../models/TripInspection";
import type { WizardStepId } from "../models/WizardStep";
import { DamagePhotos } from "./DamagePhotos";
import { KnownDamageItem } from "./KnownDamageItem";

type InspectionDetailsProps = {
  inspection: TripInspection;
  /** Best URL of a photo (processed, or the local preview). Defaults to the processed one. */
  urlOf?: (imageId: string) => string | null;
  /** In the wizard's review: a link to change each step. */
  onEdit?: (step: WizardStepId) => void;
};

const spotTitles: Record<string, string> = Object.fromEntries(
  [...exteriorSpots, ...interiorSpots, dashboardSpot, parkingPhotoSpot].map((spot) => [spot.slot, spot.title]),
);

function Section({
  title,
  step,
  onEdit,
  children,
}: {
  title: string;
  step: WizardStepId;
  onEdit?: (step: WizardStepId) => void;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-label">{title}</h3>
        {onEdit && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(step)}>
            <Pencil /> Change
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}

/**
 * The photos, the readings and the damage report of an inspection (wizard review, trip page): new damage with its
 * photos, and the car's known damage the renter confirmed is still there.
 */
export function InspectionDetails({ inspection, urlOf, onEdit }: InspectionDetailsProps) {
  const url = (imageId: string, fallback: string | null) => urlOf?.(imageId) ?? fallback;
  // Ticked known damage, resolved from the car's register; repaired since then, it is only counted.
  const knownDamage = useKnownDamage(inspection.stillThereIds.length > 0 ? inspection.listingId : null);
  const stillThere = (knownDamage ?? []).filter((damage) => inspection.stillThereIds.includes(damage.id));
  const unlisted = knownDamage === null ? 0 : inspection.stillThereIds.length - stillThere.length;
  const photosOf = (slots: string[]) =>
    inspection.photos
      .filter((photo) => slots.includes(photo.slot))
      .sort((a, b) => slots.indexOf(a.slot) - slots.indexOf(b.slot));
  const grid = (slots: string[]) => {
    const photos = photosOf(slots);
    if (photos.length === 0) return <p className="text-body-sm text-muted-foreground">No photos yet.</p>;
    return (
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {photos.map((photo) => {
          const src = url(photo.imageId, photo.mediumUrl);
          const label = spotTitles[photo.slot] ?? "Damage";
          return (
            <li key={photo.imageId} className="flex flex-col gap-1">
              <a
                href={photo.largeUrl ?? src ?? undefined}
                target="_blank"
                rel="noreferrer"
                className="overflow-hidden rounded-md border"
              >
                <AspectRatio ratio={4 / 3} className="bg-muted">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                    <img src={src} alt={label} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <Spinner />
                    </div>
                  )}
                </AspectRatio>
              </a>
              <span className="text-caption text-muted-foreground">{label}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <Section title="Outside" step="exterior" onEdit={onEdit}>
        {grid(exteriorSpots.map((spot) => spot.slot))}
      </Section>
      <Separator />
      <Section title="Inside" step="interior" onEdit={onEdit}>
        {grid(interiorSpots.map((spot) => spot.slot))}
      </Section>
      <Separator />
      <Section title="Dashboard" step="dashboard" onEdit={onEdit}>
        <div className="grid grid-cols-2 gap-3 text-body-sm">
          <div className="flex items-center gap-2">
            <Gauge className="size-4 text-muted-foreground" />
            {inspection.odometerKm !== null ? `${inspection.odometerKm.toLocaleString()} km` : "Not read yet"}
          </div>
          <div className="flex items-center gap-2">
            <Fuel className="size-4 text-muted-foreground" />
            {inspection.fuelLevelEighths !== null ? fuelLabel(inspection.fuelLevelEighths) : "Not read yet"}
          </div>
        </div>
        {grid(["DASHBOARD"])}
      </Section>
      <Separator />
      <Section title="Damage" step="damage" onEdit={onEdit}>
        {inspection.damageFound === null ? (
          <p className="text-body-sm text-muted-foreground">Not answered yet.</p>
        ) : inspection.damageFound ? (
          <div className="flex flex-col gap-4">
            {inspection.newDamages.map((damage, index) => (
              <div key={damage.damageId} className="flex flex-col gap-2">
                <p className="flex items-start gap-2 text-body-sm">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                  <span>
                    <span className="font-medium">New damage {index + 1}: </span>
                    {damage.description ?? "see the photos."}
                  </span>
                </p>
                <DamagePhotos
                  label={`New damage ${index + 1}, photo`}
                  photos={damage.imageIds.map((imageId) => {
                    const photo = inspection.photos.find((candidate) => candidate.imageId === imageId);
                    return {
                      imageId,
                      url: url(imageId, photo?.thumbnailUrl ?? null),
                      largeUrl: photo?.largeUrl ?? null,
                    };
                  })}
                />
              </div>
            ))}
            {stillThere.length > 0 && (
              <div className="flex flex-col gap-3">
                <p className="text-body-sm font-medium">Known damage, still there</p>
                {stillThere.map((damage) => (
                  <KnownDamageItem key={damage.id} damage={damage} />
                ))}
              </div>
            )}
            {unlisted > 0 && (
              <p className="text-body-sm text-muted-foreground">
                {unlisted === 1
                  ? "1 earlier reported damage is still there."
                  : `${unlisted} earlier reported damages are still there.`}
              </p>
            )}
          </div>
        ) : (
          <p className="flex items-center gap-2 text-body-sm">
            <ShieldCheck className="size-4 text-success" /> No damage found.
          </p>
        )}
      </Section>
      {inspection.parkingSpotRequired && (
        <>
          <Separator />
          <Section title="Where the car was left" step="parking" onEdit={onEdit}>
            {inspection.parkingSpot ? (
              <div className="flex flex-col gap-3 text-body-sm">
                {mapConfig.apiKey && <PickupSpotMap point={inspection.parkingSpot} label="Where the car was left" />}
                {inspection.parkingSpot.note && <p className="whitespace-pre-line">{inspection.parkingSpot.note}</p>}
                <Button asChild variant="outline" size="sm" className="self-start">
                  <a href={directionsUrl(inspection.parkingSpot)} target="_blank" rel="noopener noreferrer">
                    <Navigation /> Directions
                  </a>
                </Button>
                {inspection.photos.some((photo) => photo.slot === "PARKING") && grid(["PARKING"])}
              </div>
            ) : (
              <p className="text-body-sm text-muted-foreground">Not marked yet.</p>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
