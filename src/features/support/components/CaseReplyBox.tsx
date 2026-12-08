"use client";

import { useRef } from "react";
import { ImagePlus, SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCaseReply } from "../hooks/useCaseReply";
import { CASE_PHOTO_TYPES } from "../models/casePhotos";
import { CaseReplyPhotos } from "./CaseReplyPhotos";

/**
 * The message box under a request's thread, like a trip chat's: photos (picked or pasted) and text; on a solved
 * request, writing opens it again.
 */
export function CaseReplyBox({ caseId, solved }: { caseId: string; solved: boolean }) {
  const reply = useCaseReply(caseId);
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = reply.sending || reply.uploading;
  return (
    <form noValidate onSubmit={reply.onSubmit} className="flex flex-col gap-1 border-t bg-card p-3">
      {reply.photos.length > 0 && (
        <CaseReplyPhotos photos={reply.photos} rejectedCount={reply.rejectedCount} onRemove={reply.removePhoto} />
      )}
      <div className="flex min-w-0 items-end gap-2">
        <input
          ref={fileInput}
          type="file"
          accept={CASE_PHOTO_TYPES.join(",")}
          multiple
          hidden
          onChange={(event) => {
            void reply.addPhotos(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 rounded-full text-muted-foreground"
          aria-label="Add photos"
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus />
        </Button>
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
                placeholder={solved ? "Not sorted? Write to reopen" : "Message support"}
                className="max-h-40 min-h-11 resize-none overflow-y-auto wrap-anywhere"
                onKeyDown={reply.onKeyDown}
                onPaste={reply.onPaste}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button
          type="submit"
          size="icon"
          className="shrink-0 rounded-full"
          aria-label={reply.uploading ? "Uploading photos" : "Send"}
          disabled={busy}
        >
          {busy ? <Spinner /> : <SendHorizontal />}
        </Button>
      </div>
    </form>
  );
}
