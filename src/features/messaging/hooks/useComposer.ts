"use client";

import type { KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messageSchema, type MessageInput } from "../schemas/messageSchema";

/**
 * The chat composer's form (React Hook Form + zod). Enter sends, Shift+Enter starts a new line; Enter on an empty
 * box does nothing, the Send button shows why.
 */
export function useComposer(onSend: (text: string) => void) {
  const form = useForm<MessageInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { text: "" },
  });

  const onSubmit = form.handleSubmit(({ text }) => {
    onSend(text);
    form.reset({ text: "" });
  });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    if (form.getValues("text").trim().length > 0) {
      void onSubmit();
    }
  };

  return { form, onSubmit, onKeyDown };
}
