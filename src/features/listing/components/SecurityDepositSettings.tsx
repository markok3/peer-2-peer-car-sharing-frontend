"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useSecurityDepositForm, useSecurityDepositSettings } from "../hooks/useSecurityDepositSettings";
import type { Listing } from "../models/Listing";
import { listingTitle } from "../models/listingTitle";
import { MAX_SECURITY_DEPOSIT, MIN_SECURITY_DEPOSIT } from "../schemas/securityDepositSchema";

const HOW_IT_WORKS = [
  "Renters see it on the car's page and at checkout, before they book.",
  "Before the trip starts the renter puts it on hold on their card. It's a hold, not a charge, and they can't start the trip without it.",
  "We release it 24 hours after the car is back, unless you file a damage claim by then.",
  "With a claim open we keep the hold. Once the claim is settled it pays you first; the renter pays anything above it by card.",
];

/**
 * A car's security deposit (security deposit v1, like Turo's and Getaround's): an optional amount renters hold on
 * their card from pick-up until 24 hours after the return, which pays a damage claim first.
 */
export function SecurityDepositSettings({ listingId }: { listingId: string }) {
  const settings = useSecurityDepositSettings(listingId);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/host/vehicles">
          <ArrowLeft /> Your cars
        </Link>
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-h2">Security deposit</h1>
        <p className="text-muted-foreground">
          {settings.listing ? `${listingTitle(settings.listing)}: ` : ""}
          ask renters to hold an amount on their card during the trip, so a damage claim is covered.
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
      {settings.loading && <SecurityDepositSettingsSkeleton />}
      {settings.listing && (
        <SecurityDepositForm key={settings.listing.id} listing={settings.listing} onSaved={settings.saved} />
      )}
    </div>
  );
}

function SecurityDepositForm({ listing, onSaved }: { listing: Listing; onSaved: (next: Listing) => void }) {
  const deposit = useSecurityDepositForm(listing, onSaved);
  const { control } = deposit.form;

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={deposit.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
            <label htmlFor="security-deposit-required">Ask for a security deposit</label>
          </CardTitle>
          <CardDescription>
            Changes apply to trips booked from now on; booked trips keep the deposit they were booked with.
          </CardDescription>
          <CardAction>
            <Controller
              name="required"
              control={control}
              render={({ field }) => (
                <Switch
                  id="security-deposit-required"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {deposit.required && (
            <Controller
              name="amount"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="sm:max-w-xs">
                  <FieldLabel htmlFor="security-deposit-amount">Deposit</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="security-deposit-amount"
                      inputMode="numeric"
                      placeholder="250"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{deposit.currency}</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    A whole amount from {MIN_SECURITY_DEPOSIT} to {MAX_SECURITY_DEPOSIT}. A higher deposit can put some
                    renters off.
                  </FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          )}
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

      {deposit.formError && (
        <Alert variant="error">
          <AlertDescription>{deposit.formError}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={deposit.saving}>
          {deposit.saving && <Spinner />}
          Save security deposit
        </Button>
      </div>
    </form>
  );
}

/** A card shaped like the deposit setting. */
export function SecurityDepositSettingsSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-6" aria-hidden="true">
      <div className="flex items-center gap-3">
        <ShieldCheck className="size-5 text-muted-foreground" />
        <Skeleton className="h-5 w-56" />
        <Skeleton className="ml-auto h-5 w-9 rounded-full" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-9 w-full sm:max-w-xs" />
      <Skeleton className="h-20 w-full" />
    </div>
  );
}
