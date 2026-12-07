"use client";

import { useRef } from "react";
import { ImagePlus, SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useComposer, type OutgoingMessage } from "../hooks/useComposer";
import { PHOTO_TYPES } from "../models/reactions";
import { ComposerPhotos } from "./ComposerPhotos";

type ComposerProps = { counterpartName: string; onSend: (message: OutgoingMessage) => void };

/**
 * The message box under the chat: Enter sends, Shift+Enter adds a line. The photo button (or pasting or dropping
 * images) attaches photos, which upload at once; Send waits until they are uploaded.
 */
export function Composer({ counterpartName, onSend }: ComposerProps) {
  const composer = useComposer(onSend);
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <form
      noValidate
      onSubmit={composer.onSubmit}
      onDrop={composer.onDrop}
      onDragOver={composer.onDragOver}
      className="border-t bg-card p-3"
    >
      {composer.photos.length > 0 && (
        <ComposerPhotos
          photos={composer.photos}
          rejectedCount={composer.rejectedCount}
          onRemove={composer.removePhoto}
        />
      )}
      <div className="flex min-w-0 items-end gap-2">
        <input
          ref={fileInput}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          multiple
          hidden
          onChange={(event) => {
            void composer.addPhotos(Array.from(event.target.files ?? []));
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
          control={composer.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="min-w-0 flex-1 gap-1">
              <Textarea
                {...field}
                rows={1}
                aria-label={`Message ${counterpartName}`}
                aria-invalid={fieldState.invalid}
                placeholder={`Message ${counterpartName}`}
                className="max-h-40 min-h-11 resize-none overflow-y-auto wrap-anywhere"
                onKeyDown={composer.onKeyDown}
                onPaste={composer.onPaste}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button
          type="submit"
          size="icon"
          className="shrink-0 rounded-full"
          aria-label={composer.uploading ? "Uploading photos" : "Send"}
          disabled={composer.uploading}
        >
          {composer.uploading ? <Spinner /> : <SendHorizontal />}
        </Button>
      </div>
    </form>
  );
}
