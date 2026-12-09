"use client";

import Link from "next/link";
import { ArrowLeft, Gauge } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useMileageForm, useMileageSettings } from "../hooks/useMileageSettings";
import type { Listing } from "../models/Listing";
import { listingTitle } from "../models/listingTitle";
import { MileageFields } from "./MileageFields";

const HOW_IT_WORKS = [
  "Renters see the kilometres included and your fee per extra km on the car's page and at checkout.",
  "At check-in and check-out you both photograph the dashboard. The odometer readings say how far the car went.",
  "Anything over the allowance (km a day times the trip's days) is charged to the renter's card when the trip ends.",
  "You earn it like the trip, less the usual platform fee. If the renter disputes it, our team checks the photos and decides.",
];

/** A car's kilometre allowance and fee per extra km (extra mileage v1). */
export function MileageSettings({ listingId }: { listingId: string }) {
  const settings = useMileageSettings(listingId);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/host/vehicles">
          <ArrowLeft /> Your cars
        </Link>
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-h2">Kilometres</h1>
        <p className="text-muted-foreground">
          {settings.listing ? `${listingTitle(settings.listing)}: how` : "How"} far renters can drive a day, and what they pay for every kilometre more.
        </p>
      </header>
      {settings.error && (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{settings.error.message || "The car could not be loaded."}</span>
            <Button variant="outline" size="sm" onClick={settings.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {settings.loading && <MileageSettingsSkeleton />}
      {settings.listing && <MileageForm key={settings.listing.id} listing={settings.listing} onSaved={settings.saved} />}
    </div>
  );
}

function MileageForm({ listing, onSaved }: { listing: Listing; onSaved: (next: Listing) => void }) {
  const mileage = useMileageForm(listing, onSaved);

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={mileage.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="size-5 text-primary" aria-hidden="true" />
            Kilometre allowance
          </CardTitle>
          <CardDescription>
            Changes apply to trips booked from now on; booked trips keep the allowance and fee they were booked with.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <MileageFields control={mileage.form.control} currency={mileage.currency} />
          <div className="flex flex-col gap-2">
            <p className="text-body-sm font-medium">How it works</p>
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-body-sm text-muted-foreground">
              {HOW_IT_WORKS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>

      {mileage.formError && (
        <Alert variant="error">
          <AlertDescription>{mileage.formError}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={mileage.saving}>
          {mileage.saving && <Spinner />}
          Save kilometres
        </Button>
      </div>
    </form>
  );
}

/** A card shaped like the mileage setting. */
export function MileageSettingsSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-6" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Gauge className="size-5 text-muted-foreground" />
        <Skeleton className="h-5 w-48" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-5 w-56" />
      <div className="grid gap-6 sm:grid-cols-2">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
      <Skeleton className="h-20 w-full" />
    </div>
  );
}
