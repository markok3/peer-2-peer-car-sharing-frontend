"use client";

import { Send } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useNewCaseForm } from "../hooks/useNewCaseForm";
import { isUrgentTopic, topicsFor } from "../models/CaseTopic";
import type { CaseAbout, SupportSide } from "../models/SupportSide";
import { SafetyNotice } from "./SafetyNotice";

type NewCaseFormProps = {
  side: SupportSide;
  about: CaseAbout;
  /** Called once the request is open, before going to it (a dialog closes itself). */
  onOpened?: () => void;
  /** Field ids must be unique on the page: the dialog and the full page use different prefixes. */
  idPrefix?: string;
};

/** The "Contact support" fields: topic, a short title and the first message; the safety notice for urgent topics. */
export function NewCaseForm({ side, about, onOpened, idPrefix = "case" }: NewCaseFormProps) {
  const view = useNewCaseForm(side, about, onOpened);
  const topics = topicsFor(side);
  const hint = topics.find((topic) => topic.value === view.topic)?.hint;

  return (
    <form noValidate onSubmit={view.onSubmit}>
      <FieldGroup>
        {isUrgentTopic(view.topic) && <SafetyNotice />}
        <Controller
          name="topic"
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${idPrefix}-topic`}>What is it about?</FieldLabel>
              <Select name={field.name} value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger id={`${idPrefix}-topic`} aria-invalid={fieldState.invalid} onBlur={field.onBlur}>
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
              <FieldLabel htmlFor={`${idPrefix}-subject`}>Title</FieldLabel>
              <Input
                id={`${idPrefix}-subject`}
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
              <FieldLabel htmlFor={`${idPrefix}-message`}>What happened?</FieldLabel>
              <Textarea
                id={`${idPrefix}-message`}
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
  );
}
