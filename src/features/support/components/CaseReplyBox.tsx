"use client";

import { SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCaseReply } from "../hooks/useCaseReply";

/** The message box under a request's thread; on a solved request, writing opens it again. */
export function CaseReplyBox({ caseId, solved }: { caseId: string; solved: boolean }) {
  const reply = useCaseReply(caseId);
  return (
    <form noValidate onSubmit={reply.onSubmit} className="flex flex-col gap-1 border-t bg-card p-3">
      <div className="flex min-w-0 items-end gap-2">
        <Controller
          name="text"
          control={reply.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="min-w-0 flex-1 gap-1">
              <Textarea
                {...field}
                rows={1}
                aria-label="Message support"
                aria-invalid={fieldState.invalid}
                placeholder={solved ? "Not sorted after all? Write here to open it again" : "Message support"}
                className="max-h-40 min-h-11 resize-none overflow-y-auto wrap-anywhere"
                onKeyDown={reply.onKeyDown}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" size="icon" className="shrink-0 rounded-full" aria-label="Send" disabled={reply.sending}>
          {reply.sending ? <Spinner /> : <SendHorizontal />}
        </Button>
      </div>
    </form>
  );
}
