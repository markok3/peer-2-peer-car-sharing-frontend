"use client";

import { SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useComposer } from "../hooks/useComposer";

type ComposerProps = { counterpartName: string; onSend: (text: string) => void };

/** The message box under the chat: Enter sends, Shift+Enter adds a line. */
export function Composer({ counterpartName, onSend }: ComposerProps) {
  const { form, onSubmit, onKeyDown } = useComposer(onSend);
  return (
    <form noValidate onSubmit={onSubmit} className="flex items-end gap-2 border-t bg-card p-3">
      <Controller
        name="text"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="flex-1 gap-1">
            <Textarea
              {...field}
              rows={1}
              aria-label={`Message ${counterpartName}`}
              aria-invalid={fieldState.invalid}
              placeholder={`Message ${counterpartName}`}
              className="max-h-40 min-h-11 resize-none"
              onKeyDown={onKeyDown}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" size="icon" className="shrink-0 rounded-full" aria-label="Send">
        <SendHorizontal />
      </Button>
    </form>
  );
}
