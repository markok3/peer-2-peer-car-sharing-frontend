"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, PartyPopper } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useSubmitStep } from "../hooks/useSubmitSteps";
import { transmissionLabels } from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

/**
 * Step "Submit your listing": a summary, what is still missing (each with a link to its step), and the submit. Once
 * submitted it shows whether the car is live or goes live as soon as the host account is activated.
 */
export function SubmitStep({ eyebrow, onBack, onGoTo }: ListingStepProps) {
  const step = useSubmitStep();
  const listing = step.listing;

  if (step.published || step.waitingForHost) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">{step.published ? <PartyPopper /> : <Clock />}</EmptyMedia>
          <EmptyTitle>{step.published ? "Your car is live" : "Your listing is submitted"}</EmptyTitle>
          <EmptyDescription>
            {step.published ? "Guests can find and book it now. You can pause it any time from My cars." : step.waitingFor}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center gap-3">
          {step.waitingForHost && (
            <Button variant="outline" disabled={step.busy} onClick={() => step.submit().catch(() => undefined)}>
              {step.busy && <Spinner />}
              Check again
            </Button>
          )}
          <Button asChild>
            <Link href="/host/vehicles">Go to my cars</Link>
          </Button>
        </EmptyContent>
        <StepError message={step.waitingForHost ? step.error : null} />
      </Empty>
    );
  }

  return (
    <form
      className="space-y-8"
      onSubmit={async (event) => {
        event.preventDefault();
        try {
          await step.submit();
        } catch {
          // shown by StepError
        }
      }}
    >
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Submit your listing"
        description="Check the summary below. Once submitted, guests can find and book your car."
      />
      {listing?.car && (
        <Card>
          <CardHeader>
            <CardTitle>
              {listing.car.make} {listing.car.model} {listing.car.year}
            </CardTitle>
            <CardDescription>
              {transmissionLabels[listing.car.transmission]}
              {listing.location && ` · ${listing.location.city}`}
              {listing.dailyPrice && ` · ${listing.dailyPrice.amount} ${listing.dailyPrice.currency} / day`}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {listing.photos.length} {listing.photos.length === 1 ? "photo" : "photos"}
            {listing.specs && ` · ${listing.specs.seats} seats · ${listing.specs.doors} doors`}
          </CardContent>
        </Card>
      )}
      {step.missing.length > 0 ? (
        <Alert variant="warning">
          <CircleAlert />
          <AlertTitle>Finish these steps first</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 space-y-1">
              {step.missing.map((item) => (
                <li key={item.step}>
                  <Button type="button" variant="link" className="h-auto p-0" onClick={() => onGoTo(item.step)}>
                    {item.label}
                  </Button>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>Everything is ready</AlertTitle>
          <AlertDescription>
            {step.processingPhotos
              ? "Your photos are still being processed; they appear in your listing in a moment."
              : "Your car is ready to be listed."}
          </AlertDescription>
        </Alert>
      )}
      <StepError message={step.error} />
      <WizardActions
        onBack={onBack}
        continueLabel="Submit listing"
        busy={step.busy}
        disabled={step.missing.length > 0}
      />
    </form>
  );
}
