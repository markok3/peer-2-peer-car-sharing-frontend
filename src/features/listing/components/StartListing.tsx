"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, ClipboardList, IdCard, ImagePlus, Smartphone } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useMyListings } from "../hooks/useMyListings";
import { listingTitle } from "../models/listingTitle";

const youWillNeed = [
  { icon: ClipboardList, text: "Your car's VIN or make, model and year, and its license plate" },
  { icon: ImagePlus, text: "A few good photos of the car, inside and out" },
  { icon: IdCard, text: "Your driver's license" },
  { icon: Smartphone, text: "Your mobile phone, to confirm your number" },
];

/**
 * Entry of "List your car": offers to continue a listing the host left unfinished, or starts a new one and opens
 * its first step.
 */
export function StartListing() {
  const router = useRouter();
  const { listings, inProgress, busy, error, start } = useMyListings();

  async function startNew() {
    try {
      const listing = await start();
      router.push(`/host/vehicles/${listing.id}/setup`);
    } catch {
      // shown below
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-h2">List your car</h1>
        <p className="text-muted-foreground">
          It takes about 15 minutes. Your progress is saved after every step, so you can stop and continue later.
        </p>
      </header>
      {listings === null && !error ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          {inProgress.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Continue where you left off</CardTitle>
                <CardDescription>You have started listing these cars.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {inProgress.map((listing) => (
                    <li key={listing.id} className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium">{listingTitle(listing)}</span>
                      <Button asChild variant="outline">
                        <Link href={`/host/vehicles/${listing.id}/setup`}>Continue</Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle>{inProgress.length > 0 ? "Or list another car" : "What you will need"}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {youWillNeed.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button size="lg" disabled={busy} onClick={startNew}>
                {busy && <Spinner />}
                {inProgress.length > 0 ? "Start a new car" : "Get started"}
              </Button>
            </CardFooter>
          </Card>
        </>
      )}
      {error && (
        <Alert variant="error">
          <CircleAlert />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
