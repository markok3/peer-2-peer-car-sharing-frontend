"use client";

import Link from "next/link";
import { ArrowLeft, MapPin, Plane, Truck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeliverySettings } from "../hooks/useDeliverySettings";
import { DeliverySettingsForm } from "./DeliverySettingsForm";

/**
 * The host's delivery settings of one car (delivery v1): bringing the car to the renter's address within a radius,
 * and handing it over at airports, each with the host's own fees.
 */
export function DeliverySettings({ listingId }: { listingId: string }) {
  const settings = useDeliverySettings(listingId);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/host/vehicles">
          <ArrowLeft /> Your cars
        </Link>
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-h2">Delivery</h1>
        <p className="text-muted-foreground">
          {settings.data ? `${settings.data.carName}: ` : ""}
          bring the car to renters and pick it up again, for a fee you set. The car still shows at its own spot on the
          map; delivery is an extra option at checkout.
        </p>
      </header>
      {settings.error && (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{settings.error.message || "The delivery settings could not be loaded."}</span>
            <Button variant="outline" size="sm" onClick={settings.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {settings.loading && <DeliverySettingsSkeleton />}
      {settings.data && <DeliverySettingsForm key={settings.data.listingId} data={settings.data} onSaved={settings.saved} />}
    </div>
  );
}

/** Two cards shaped like the address and airport settings. */
export function DeliverySettingsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      {[Truck, Plane].map((Icon, index) => (
        <div key={index} className="flex flex-col gap-4 rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <Icon className="size-5 text-muted-foreground" />
            <Skeleton className="h-5 w-56" />
            <Skeleton className="ml-auto h-5 w-9 rounded-full" />
          </div>
          <Skeleton className="h-4 w-3/4" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
          {index === 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4" />
              <Skeleton className="h-4 w-40" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
