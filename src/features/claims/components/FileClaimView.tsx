"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, Plus, RotateCw, Trash2, TriangleAlert, X } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useFileClaimForm } from "../hooks/useFileClaimForm";
import { useFilingOptions } from "../hooks/useClaims";
import { formatClaimDay, formatClaimMoment, formatClaimMoney } from "../models/claimFormat";
import { claimPath } from "../models/ClaimSide";
import type { FilingOptions } from "../models/FilingOptions";
import type { ReportedDamage } from "../models/ReportedDamage";
import { ClaimPhotos } from "./ClaimPhotos";
import { ClaimViewSkeleton } from "./ClaimSkeletons";

type FileClaimViewProps = { bookingId: string };

/** Host: "Claim damage" for a trip that ended, within the filing window. */
export function FileClaimView({ bookingId }: FileClaimViewProps) {
  const view = useFilingOptions(bookingId);
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={`/host/trips/${bookingId}`}>
        <ArrowLeft /> Back to the trip
      </Link>
    </Button>
  );

  if (view.failed) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>{view.notFound ? "We couldn't find this trip" : "This didn't load"}</EmptyTitle>
            <EmptyDescription>{view.notFound ? "Check the link." : view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          {!view.notFound && (
            <EmptyContent>
              <Button variant="outline" onClick={view.retry}>
                <RotateCw /> Try again
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </div>
    );
  }
  if (view.loading || !view.options) {
    return <ClaimViewSkeleton />;
  }
  const options = view.options;
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 wrap-anywhere">Claim damage: {options.carName ?? "car"}</h1>
        <p className="text-body-sm text-muted-foreground">
          Trip ended {formatClaimDay(options.tripEndDate)}.
          {options.canFile && ` You can claim until ${formatClaimMoment(options.fileBefore)}.`}
        </p>
      </div>
      {options.canFile ? (
        <ClaimForm options={options} />
      ) : (
        <Alert variant="info">
          <AlertTitle>You can&apos;t claim damage for this trip</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <p>{options.whyNot}</p>
            {options.claimId && (
              <Button asChild variant="outline" size="sm">
                <Link href={claimPath("host", options.claimId)}>See the claim</Link>
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

function ClaimForm({ options }: { options: FilingOptions }) {
  const claimable = options.damages.filter((damage) => damage.claimable);
  const atPickUp = options.damages.filter((damage) => !damage.claimable);
  const view = useFileClaimForm(options.bookingId, claimable.length === 1 ? claimable[0].damageId : null);
  return (
    <form noValidate onSubmit={view.onSubmit} className="flex flex-col gap-6">
      <Alert variant="info">
        <AlertTitle>How a claim works</AlertTitle>
        <AlertDescription>
          Add one item per repair, with your estimate or quote and photos of the damage. The renter has 48 hours to
          accept or dispute it. If they dispute it or don&apos;t answer, our team compares the check-in and check-out
          photos and decides. Damage reported at pick-up was there before the trip and can&apos;t be claimed.
        </AlertDescription>
      </Alert>

      {atPickUp.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Damage the renter found at pick-up</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {atPickUp.map((damage) => (
              <DamageSummary key={damage.damageId} damage={damage} />
            ))}
          </CardContent>
        </Card>
      )}

      <Controller
        name="items"
        control={view.form.control}
        render={({ fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid} className="gap-4">
            <FieldLegend>What you claim for</FieldLegend>
            {view.items.map((item) => (
              <ItemCard key={item.key} view={view} item={item} claimable={claimable} currency={options.currency} />
            ))}
            {view.canAddItem && (
              <Button type="button" variant="outline" className="h-11 w-full" onClick={view.addItem}>
                <Plus /> Add another item
              </Button>
            )}
            <FieldError errors={[fieldState.error?.root ?? fieldState.error]} />
          </FieldSet>
        )}
      />

      {view.errorMessage && (
        <Alert variant="error">
          <AlertDescription>{view.errorMessage}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body font-semibold tabular-nums">
          Total: {formatClaimMoney(view.total, options.currency)}
        </p>
        <Button type="submit" className="h-12 sm:h-9" disabled={view.saving || view.uploading}>
          {view.saving && <Spinner />} Send the claim
        </Button>
      </div>
    </form>
  );
}

function DamageSummary({ damage }: { damage: ReportedDamage }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-body-sm">{damage.description ?? "Damage, see the photos"}</p>
      <p className="text-caption text-muted-foreground">Reported {formatClaimMoment(damage.reportedAt)}</p>
      <ClaimPhotos
        label="Reported damage photo"
        photos={damage.photos.map((photo) => ({ key: photo.thumbnailUrl, url: photo.thumbnailUrl, largeUrl: photo.largeUrl }))}
      />
    </div>
  );
}

type FormView = ReturnType<typeof useFileClaimForm>;

function ItemCard({
  view,
  item,
  claimable,
  currency,
}: {
  view: FormView;
  item: FormView["items"][number];
  claimable: ReportedDamage[];
  currency: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const number = item.index + 1;
  return (
    <Card className="gap-4 py-4">
      <CardHeader className="flex flex-row items-center justify-between px-4">
        <CardTitle className="text-label">Item {number}</CardTitle>
        {view.items.length > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Remove item ${number}`}
            onClick={() => view.removeItem(item.index)}
          >
            <Trash2 /> Remove
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4">
        <Controller
          name={`items.${item.index}.description`}
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`claim-item-${item.index}-description`}>What was damaged</FieldLabel>
              <Textarea
                id={`claim-item-${item.index}-description`}
                rows={3}
                placeholder="Deep scratch on the rear bumper, needs repainting."
                aria-invalid={fieldState.invalid}
                {...field}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name={`items.${item.index}.estimate`}
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`claim-item-${item.index}-estimate`}>Repair estimate</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id={`claim-item-${item.index}-estimate`}
                  inputMode="decimal"
                  placeholder="180.00"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>{currency}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>From a repair shop&apos;s quote or invoice; add a photo of it below.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {claimable.length > 0 && (
          <Controller
            name={`items.${item.index}.damageIds`}
            control={view.form.control}
            render={({ fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid}>
                <FieldLegend variant="label">Damage the renter reported at the return</FieldLegend>
                <FieldDescription>Tick the damage this item is about.</FieldDescription>
                {claimable.map((damage) => (
                  <Field key={damage.damageId} orientation="horizontal" className="items-start">
                    <Checkbox
                      id={`claim-item-${item.index}-damage-${damage.damageId}`}
                      checked={item.isLinked(damage.damageId)}
                      onCheckedChange={(checked) => view.toggleDamage(item.index, damage.damageId, checked === true)}
                    />
                    <FieldLabel
                      htmlFor={`claim-item-${item.index}-damage-${damage.damageId}`}
                      className="flex-col items-start font-normal"
                    >
                      <DamageSummary damage={damage} />
                    </FieldLabel>
                  </Field>
                ))}
                <FieldError errors={[fieldState.error]} />
              </FieldSet>
            )}
          />
        )}
        <Controller
          name={`items.${item.index}.photoIds`}
          control={view.form.control}
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Your photos</FieldLabel>
              {item.photos.length > 0 && (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {item.photos.map((photo, photoIndex) => (
                    <li key={photo.imageId} className="relative overflow-hidden rounded-md border">
                      <AspectRatio ratio={1} className="bg-muted">
                        {photo.url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- local previews of uploaded photos
                          <img
                            src={photo.url}
                            alt={`Item ${number}, photo ${photoIndex + 1}`}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center">
                            <Spinner />
                          </div>
                        )}
                      </AspectRatio>
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        className="absolute top-1 right-1 size-7"
                        aria-label={`Remove photo ${photoIndex + 1} of item ${number}`}
                        onClick={() => view.removePhoto(item.index, photo.imageId)}
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <Input
                ref={input}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-label={`Photos for item ${number}`}
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (files.length) void view.addPhotos(item.index, files);
                }}
              />
              {item.canAddPhotos && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  disabled={view.uploading}
                  onClick={() => input.current?.click()}
                >
                  {view.uploading ? <Spinner /> : <Camera />}
                  {view.uploading ? "Uploading" : item.photos.length ? "Add more photos" : "Add photos"}
                </Button>
              )}
              <FieldDescription>The damage up close and from further away, and the quote or invoice.</FieldDescription>
              {view.uploadError && <p className="text-body-sm text-destructive">{view.uploadError}</p>}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
