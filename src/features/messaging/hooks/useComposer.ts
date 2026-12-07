"use client";

import { useCallback, useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useImageUpload } from "@/features/media";
import type { AttachedPhoto } from "../models/MessagePhoto";
import { MAX_MESSAGE_PHOTOS, PHOTO_TYPES } from "../models/reactions";
import { messageSchema, type MessageInput } from "../schemas/messageSchema";

/** A photo in the composer: uploading to Media, ready to send, or refused by Media. */
export type ComposerPhoto = {
  key: string;
  previewUrl: string;
  status: "uploading" | "ready" | "rejected";
  imageId: string | null;
};

export type OutgoingMessage = { text: string; photos: AttachedPhoto[] };

const isReady = (photo: ComposerPhoto) => photo.status === "ready" && photo.imageId !== null;

/**
 * The chat composer's form (React Hook Form + zod) and its photos. Enter sends, Shift+Enter starts a new line. Photos
 * (picked, pasted or dropped) upload to Media at once as public images and are sent with the next message; sending
 * waits until every photo finished uploading. Photos Media refused stay visible, marked, and are not sent.
 */
export function useComposer(onSend: (message: OutgoingMessage) => void) {
  const form = useForm<MessageInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { text: "", photos: [] },
  });
  const { upload } = useImageUpload("PUBLIC");
  const [photos, setPhotos] = useState<ComposerPhoto[]>([]);
  const photosRef = useRef(photos);
  const uploading = photos.some((photo) => photo.status === "uploading");
  const rejectedCount = photos.filter((photo) => photo.status === "rejected").length;

  useEffect(() => {
    photosRef.current = photos;
    const ready = photos.filter(isReady).map((photo) => ({ imageId: photo.imageId!, previewUrl: photo.previewUrl }));
    form.setValue("photos", ready, { shouldValidate: form.formState.isSubmitted });
  }, [form, photos]);

  const addPhotos = useCallback(
    async (files: File[]) => {
      if (files.length === 0) {
        return;
      }
      const images = files.filter((file) => PHOTO_TYPES.includes(file.type));
      if (images.length < files.length) {
        toast.error("Only JPEG, PNG or WebP photos can be sent.");
      }
      const room = MAX_MESSAGE_PHOTOS - photosRef.current.filter((photo) => photo.status !== "rejected").length;
      const picked = images.slice(0, Math.max(0, room));
      if (images.length > picked.length) {
        toast.error(`Send up to ${MAX_MESSAGE_PHOTOS} photos at a time.`);
      }
      if (picked.length === 0) {
        return;
      }
      const added: ComposerPhoto[] = picked.map((file) => ({
        key: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(file),
        status: "uploading",
        imageId: null,
      }));
      setPhotos((current) => [...current, ...added]);
      const uploaded = await upload(picked);
      if (uploaded.length === 0) {
        toast.error("The photos couldn't be uploaded. Try again.");
      }
      uploaded.forEach((image) => URL.revokeObjectURL(image.previewUrl));
      setPhotos((current) =>
        current.map((photo) => {
          const index = added.findIndex((candidate) => candidate.key === photo.key);
          if (index < 0) {
            return photo;
          }
          const result = uploaded[index];
          return result?.status === "READY"
            ? { ...photo, status: "ready", imageId: result.id }
            : { ...photo, status: "rejected", imageId: result?.id ?? null };
        }),
      );
    },
    [upload],
  );

  const removePhoto = useCallback((key: string) => {
    setPhotos((current) => {
      const removed = current.find((photo) => photo.key === key);
      if (removed) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      return current.filter((photo) => photo.key !== key);
    });
  }, []);

  const onSubmit = form.handleSubmit(({ text, photos: attached }) => {
    if (uploading) {
      return;
    }
    onSend({ text, photos: attached });
    // The sent previews stay alive for the pending bubble; refused ones are dropped with the composer.
    photos.filter((photo) => !isReady(photo)).forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    setPhotos([]);
    form.reset({ text: "", photos: [] });
  });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    const hasContent = form.getValues("text").trim().length > 0 || photos.some(isReady);
    if (hasContent && !uploading) {
      void onSubmit();
    }
  };

  /** Images pasted into the message box are attached (text pastes as usual). */
  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData.files).filter((file) => file.type.startsWith("image/"));
    if (files.length > 0) {
      event.preventDefault();
      void addPhotos(files);
    }
  };

  /** Images dropped on the composer are attached. */
  const onDrop = (event: DragEvent<HTMLElement>) => {
    if (event.dataTransfer.files.length > 0) {
      event.preventDefault();
      void addPhotos(Array.from(event.dataTransfer.files));
    }
  };

  const onDragOver = (event: DragEvent<HTMLElement>) => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
    }
  };

  return {
    form,
    onSubmit,
    onKeyDown,
    onPaste,
    onDrop,
    onDragOver,
    photos,
    addPhotos,
    removePhoto,
    uploading,
    rejectedCount,
  };
}
