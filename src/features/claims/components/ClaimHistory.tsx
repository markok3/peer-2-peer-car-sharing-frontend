"use client";

import { SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useClaimComment } from "../hooks/useClaimActions";
import type { ClaimEntry } from "../models/ClaimEntry";
import { formatClaimMoment } from "../models/claimFormat";
import type { DamageClaim } from "../models/DamageClaim";

const WHAT: Record<ClaimEntry["kind"], string> = {
  FILED: "filed the claim",
  ACCEPTED: "accepted the claim",
  DISPUTED: "disputed the claim",
  NO_ANSWER: "",
  COMMENT: "wrote",
  NOTE: "noted",
  DECIDED: "decided",
  WITHDRAWN: "withdrew the claim",
};

function headline(entry: ClaimEntry, claim: DamageClaim) {
  if (entry.kind === "NO_ANSWER") {
    return "The renter didn't answer in time, so our team decides.";
  }
  const mine = (entry.author === "HOST" && claim.viewer === "HOST") || (entry.author === "RENTER" && claim.viewer === "RENTER");
  const who = mine
    ? "You"
    : entry.author === "HOST"
      ? claim.hostName
      : entry.author === "RENTER"
        ? claim.renterName
        : "Our support team";
  return `${who} ${WHAT[entry.kind]}`;
}

/** What happened on the claim, oldest first, and a comment box for both sides while it is open. */
export function ClaimHistory({ claim }: { claim: DamageClaim }) {
  const comment = useClaimComment(claim.id);
  return (
    <Card>
      <CardHeader>
        <CardTitle>History</CardTitle>
        <CardDescription>The host, the renter and our support team see everything here.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol className="flex flex-col gap-3">
          {claim.entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 border-l-2 pl-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-body-sm font-medium">{headline(entry, claim)}</span>
                <time dateTime={entry.postedAt} className="text-caption text-muted-foreground">
                  {formatClaimMoment(entry.postedAt)}
                </time>
              </div>
              {entry.text && (
                <p className="text-body-sm whitespace-pre-wrap text-muted-foreground wrap-anywhere">{entry.text}</p>
              )}
            </li>
          ))}
        </ol>
        {claim.canComment && (
          <form noValidate onSubmit={comment.onSubmit} className="flex flex-col gap-2">
            <Controller
              name="text"
              control={comment.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1">
                  <Textarea
                    {...field}
                    rows={3}
                    aria-label="Add a comment"
                    aria-invalid={fieldState.invalid}
                    placeholder="Add a comment for the other side and our team"
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Button type="submit" variant="outline" className="w-fit self-end" disabled={comment.sending}>
              {comment.sending ? <Spinner /> : <SendHorizontal />} Comment
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
