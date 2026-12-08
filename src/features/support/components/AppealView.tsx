"use client";

import Link from "next/link";
import { ArrowLeft, Scale, Send, ShieldCheck } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  RESTRICTION_REASON,
  formatRestrictionDate,
  isAppealOpen,
  type AccountRestriction,
} from "@/models/AccountRestriction";
import { useAppealForm } from "../hooks/useAppealForm";
import { supportHome, type SupportSide } from "../models/SupportSide";

type AppealViewProps = { side: SupportSide; restriction: AccountRestriction | null };

/**
 * Appealing our team's suspension or termination of the account (EU DSA Article 20): the decision with its reasons,
 * and a form whose message becomes a support request that someone other than the decider handles.
 */
export function AppealView({ side, restriction }: AppealViewProps) {
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={supportHome(side)}>
        <ArrowLeft /> Support
      </Link>
    </Button>
  );
  if (!restriction) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShieldCheck />
            </EmptyMedia>
            <EmptyTitle>Nothing to appeal</EmptyTitle>
            <EmptyDescription>Your account isn&apos;t suspended or closed by our team.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Appeal our decision</h1>
        <p className="text-body-sm text-muted-foreground">
          Someone from our team who didn&apos;t take the decision looks at your appeal and answers you here.
        </p>
      </div>
      <RestrictionDetails side={side} restriction={restriction} />
      {isAppealOpen(restriction) ? (
        <AppealForm side={side} restriction={restriction} />
      ) : (
        <Alert variant="warning">
          <AlertDescription>
            The time to appeal ended on {formatRestrictionDate(restriction.appealUntil)}.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

/** What was decided, why, and when. */
function RestrictionDetails({ side, restriction }: { side: SupportSide; restriction: AccountRestriction }) {
  const terminated = restriction.kind === "TERMINATION";
  return (
    <Alert variant={terminated ? "error" : "warning"}>
      <Scale />
      <AlertTitle>
        {terminated ? "Your account was closed" : "Your account is suspended"} because of{" "}
        {RESTRICTION_REASON[restriction.reason]} ({formatRestrictionDate(restriction.decidedAt)})
      </AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <p className="whitespace-pre-wrap">{restriction.statement}</p>
        <p>
          {terminated
            ? "You can't book, list or write to support about anything else, but you can appeal"
            : side === "host"
              ? "Renters can't find or book your cars meanwhile, but you can still write to support and appeal"
              : "You can't book cars meanwhile, but you can still write to support and appeal"}{" "}
          until {formatRestrictionDate(restriction.appealUntil)}.
        </p>
      </AlertDescription>
    </Alert>
  );
}

function AppealForm({ side, restriction }: { side: SupportSide; restriction: AccountRestriction }) {
  const view = useAppealForm(side, restriction);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your appeal</CardTitle>
        <CardDescription>Explain why the decision is wrong. You can add more in the conversation later.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={view.onSubmit}>
          <FieldGroup>
            <Controller
              name="message"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="appeal-message">Why should we change it?</FieldLabel>
                  <Textarea
                    id="appeal-message"
                    rows={8}
                    placeholder="What happened from your side, and anything that shows it (dates, trips, receipts)."
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldDescription>We usually answer within a day.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {view.errorMessage && (
              <Alert variant="error">
                <AlertDescription>{view.errorMessage}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-fit" disabled={view.saving}>
              {view.saving ? <Spinner /> : <Send />} Send appeal
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
