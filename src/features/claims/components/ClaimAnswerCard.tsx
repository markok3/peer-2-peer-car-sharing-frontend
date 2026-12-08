"use client";

import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAnswerClaimForm } from "../hooks/useClaimActions";
import { formatClaimMoment, formatClaimMoney } from "../models/claimFormat";
import type { DamageClaim } from "../models/DamageClaim";

/** Renter: accept the claim, or dispute it and say why. Without an answer by the deadline, our team decides. */
export function ClaimAnswerCard({ claim }: { claim: DamageClaim }) {
  const view = useAnswerClaimForm(claim.id);
  const amount = formatClaimMoney(claim.claimedAmount, claim.currency);
  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle>Your answer</CardTitle>
        <CardDescription>
          Answer by {formatClaimMoment(claim.answerDueAt)}. If you don&apos;t, our team decides from the photos and
          the trip&apos;s inspections.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={view.onSubmit} className="flex flex-col gap-4">
          <Controller
            name="answer"
            control={view.form.control}
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid}>
                <RadioGroup
                  name={field.name}
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  className="grid gap-3"
                >
                  <FieldLabel htmlFor="claim-accept">
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>Accept the claim</FieldTitle>
                        <FieldDescription>
                          You agree to pay {amount}. A security deposit held for this trip pays it first; you pay
                          anything left by card here in the Resolution centre.
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem id="claim-accept" value="ACCEPT" />
                    </Field>
                  </FieldLabel>
                  <FieldLabel htmlFor="claim-dispute">
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>Dispute it</FieldTitle>
                        <FieldDescription>
                          You don&apos;t agree, or not with all of it. Our team looks at both sides and decides.
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem id="claim-dispute" value="DISPUTE" />
                    </Field>
                  </FieldLabel>
                </RadioGroup>
                <FieldError errors={[fieldState.error]} />
              </FieldSet>
            )}
          />
          <Controller
            name="comment"
            control={view.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="claim-answer-comment">
                  {view.disputing ? "Why you disagree" : "Comment (optional)"}
                </FieldLabel>
                <Textarea
                  id="claim-answer-comment"
                  rows={4}
                  placeholder={
                    view.disputing
                      ? "For example: the scratch was there at pick-up, see my check-in photos."
                      : "Anything the host or our team should know."
                  }
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" className="w-full sm:w-fit" disabled={view.saving}>
            {view.saving && <Spinner />} Send my answer
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
