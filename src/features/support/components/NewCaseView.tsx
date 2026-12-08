"use client";

import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useNewCaseForm } from "../hooks/useNewCaseForm";
import { isUrgentTopic, topicsFor } from "../models/CaseTopic";
import { supportHome, type SupportSide } from "../models/SupportSide";
import { SafetyNotice } from "./SafetyNotice";

type NewCaseViewProps = { side: SupportSide; bookingId: string | null; listingId?: string | null };

/** "Contact support": what it's about, a short title and the first message; a trip is attached from its page. */
export function NewCaseView({ side, bookingId, listingId = null }: NewCaseViewProps) {
  const view = useNewCaseForm(side, { bookingId, listingId });
  const topics = topicsFor(side);
  const hint = topics.find((topic) => topic.value === view.topic)?.hint;

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href={supportHome(side)}>
          <ArrowLeft /> Support
        </Link>
      </Button>
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Contact support</h1>
        <p className="text-body-sm text-muted-foreground">
          {bookingId
            ? "We'll see this trip with your request, so you don't need to explain which one."
            : listingId
              ? "We'll see this car with your request. Someone who didn't make the first decision looks at it again."
              : "Tell us what's going on. A person from our team answers here."}
        </p>
      </div>

      {isUrgentTopic(view.topic) && <SafetyNotice />}

      <Card>
        <CardContent>
          <form noValidate onSubmit={view.onSubmit}>
            <FieldGroup>
              <Controller
                name="topic"
                control={view.form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="case-topic">What is it about?</FieldLabel>
                    <Select name={field.name} value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger id="case-topic" aria-invalid={fieldState.invalid} onBlur={field.onBlur}>
                        <SelectValue placeholder="Pick a topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map((topic) => (
                          <SelectItem key={topic.value} value={topic.value}>
                            {topic.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {hint && <FieldDescription>{hint}</FieldDescription>}
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="subject"
                control={view.form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="case-subject">Title</FieldLabel>
                    <Input
                      id="case-subject"
                      placeholder="The car's battery is flat"
                      maxLength={120}
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="message"
                control={view.form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="case-message">What happened?</FieldLabel>
                    <Textarea
                      id="case-message"
                      rows={6}
                      placeholder="What happened, when, and what you need from us."
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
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
                {view.saving ? <Spinner /> : <Send />} Send request
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
