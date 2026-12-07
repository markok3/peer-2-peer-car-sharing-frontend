import Link from "next/link";
import { CircleCheck, CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type EmailConfirmationState =
  | { status: "confirming" }
  | { status: "confirmed"; email: string }
  | { status: "failed"; message: string };

/**
 * The page a confirmation link opens, the same for renters and hosts: confirming, confirmed (the new email is now the
 * login) or why it did not work, always with a way back to the settings.
 *
 * @param backHref the Settings → Profile page of this side of the app
 */
export function EmailConfirmationView({ state, backHref }: { state: EmailConfirmationState; backHref: string }) {
  if (state.status === "confirming") {
    return <EmailConfirmationSkeleton />;
  }
  const confirmed = state.status === "confirmed";
  return (
    <Card>
      <CardHeader className="items-start">
        <div className={confirmed ? "text-success" : "text-destructive"}>
          {confirmed ? <CircleCheck className="size-8" /> : <CircleX className="size-8" />}
        </div>
        <CardTitle>{confirmed ? "Your email is changed" : "We couldn't confirm your email"}</CardTitle>
        <CardDescription>
          {confirmed ? (
            <>
              From now on you log in with <span className="font-medium text-foreground">{state.email}</span>, and we
              send your emails there.
            </>
          ) : (
            state.message
          )}
        </CardDescription>
      </CardHeader>
      {!confirmed && (
        <CardContent className="text-sm text-muted-foreground">
          You can ask for a new link in your profile settings. Your current email keeps working.
        </CardContent>
      )}
      <CardFooter className="border-t">
        <Button asChild variant={confirmed ? "default" : "outline"}>
          <Link href={backHref}>Back to your profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

/** Shaped like the confirmation card, while the link is being checked. */
export function EmailConfirmationSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Confirming your email">
      <CardHeader className="gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </CardHeader>
      <CardFooter className="border-t">
        <Skeleton className="h-9 w-40" />
      </CardFooter>
    </Card>
  );
}
