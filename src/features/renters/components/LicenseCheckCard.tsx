"use client";

import { format, parseISO } from "date-fns";
import { BadgeCheck, Camera, IdCard, RotateCcw, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useLicenseCheck } from "../hooks/useLicenseCheck";

type LicenseCheckCardProps = {
  /** Where the provider sends the renter back to, for example the checkout they came from. */
  returnPath?: string;
  className?: string;
};

const longDate = (date: string) => format(parseISO(date), "d MMMM yyyy");

/**
 * The renter's driver's license: verified, being checked, or a button that starts the automatic check at the ID
 * verification provider (photos of the license and a selfie, about two minutes). Nobody types license details.
 * Used on /account/verification and as a step of checkout.
 */
export function LicenseCheckCard({ returnPath = "/account/verification", className }: LicenseCheckCardProps) {
  const check = useLicenseCheck(returnPath);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IdCard className="size-5 text-muted-foreground" /> Driver&apos;s license
        </CardTitle>
        <CardDescription>
          We check it automatically with our ID verification partner before your first trip.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {check.status === null && !check.errorMessage && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        )}

        {check.status === "verified" && check.expiresOn && (
          <Alert variant="success">
            <BadgeCheck />
            <AlertTitle>Your license is verified</AlertTitle>
            <AlertDescription>
              You can book trips that end before {longDate(check.expiresOn)}, when your license expires.
            </AlertDescription>
          </Alert>
        )}

        {check.status === "expiring" && check.expiresOn && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>Your license expires on {longDate(check.expiresOn)}</AlertTitle>
            <AlertDescription>Check your renewed license so you can keep booking.</AlertDescription>
          </Alert>
        )}

        {check.status === "checking" && (
          <Alert variant="info">
            <Spinner />
            <AlertTitle>We&apos;re checking your license</AlertTitle>
            <AlertDescription>
              This usually takes a minute or two. You can leave this page; we&apos;ll email you when it&apos;s done.
            </AlertDescription>
          </Alert>
        )}

        {check.status === "retry" && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>We couldn&apos;t verify your license</AlertTitle>
            <AlertDescription>{check.retryHint ?? "Please check again."}</AlertDescription>
          </Alert>
        )}

        {check.status === "none" && (
          <ul className="flex flex-col gap-2 text-body-sm text-muted-foreground">
            <li className="flex gap-2">
              <Camera className="mt-0.5 size-4 shrink-0" /> Take photos of both sides of your license and a selfie.
            </li>
            <li className="flex gap-2">
              <BadgeCheck className="mt-0.5 size-4 shrink-0" /> Most licenses are verified within minutes.
            </li>
          </ul>
        )}

        {check.errorMessage && (
          <Alert variant="error">
            <AlertDescription>{check.errorMessage}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      {(check.status === "none" || check.status === "retry" || check.status === "expiring") && (
        <CardFooter>
          <Button onClick={check.start} disabled={check.busy}>
            {check.busy ? <Spinner /> : check.status === "none" ? <IdCard /> : <RotateCcw />}
            {check.status === "none" ? "Verify your license" : "Check again"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
