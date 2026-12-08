"use client";

import { useCallback, useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useImageUpload } from "@/features/media";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { CASE_PHOTO_TYPES, MAX_CASE_PHOTOS } from "../models/casePhotos";
import { caseMessageSchema, type CaseMessageInput } from "../schemas/caseMessageSchema";
import { sendCaseMessage } from "../store/supportThunks";

/** A photo in the message box: uploading to Media, ready to send, or refused by Media. */
export type ReplyPhoto = {
  key: string;
  previewUrl: string;
  status: "uploading" | "ready" | "rejected";
  imageId: string | null;
};

/**
 * The message box under a case's thread: Enter sends, Shift+Enter adds a line. Photos (picked or pasted) upload to
 * Media at once as public images and go with the next message; sending waits until they are uploaded. Photos Media
 * refused stay visible, marked, and are not sent.
 */
export function useCaseReply(caseId: string) {
  const dispatch = useAppDispatch();
  const form = useForm<CaseMessageInput>({
    resolver: zodResolver(caseMessageSchema),
    defaultValues: { text: "", photoIds: [] },
  });
  const { upload } = useImageUpload("PUBLIC");
  const [photos, setPhotos] = useState<ReplyPhoto[]>([]);
  const photosRef = useRef(photos);
  const uploading = photos.some((photo) => photo.status === "uploading");

  useEffect(() => {
    photosRef.current = photos;
    const ready = photos.flatMap((photo) => (photo.status === "ready" && photo.imageId ? [photo.imageId] : []));
    form.setValue("photoIds", ready, { shouldValidate: form.formState.isSubmitted });
  }, [form, photos]);

  const addPhotos = useCallback(
    async (files: File[]) => {
      const images = files.filter((file) => CASE_PHOTO_TYPES.includes(file.type));
      if (images.length < files.length) {
        toast.error("Only JPEG, PNG or WebP photos can be sent.");
      }
      const room = MAX_CASE_PHOTOS - photosRef.current.filter((photo) => photo.status !== "rejected").length;
      const picked = images.slice(0, Math.max(0, room));
      if (images.length > picked.length) {
        toast.error(`Send up to ${MAX_CASE_PHOTOS} photos at a time.`);
      }
      if (picked.length === 0) {
        return;
      }
      const added: ReplyPhoto[] = picked.map((file) => ({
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
      current.filter((photo) => photo.key === key).forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
      return current.filter((photo) => photo.key !== key);
    });
  }, []);

  const onSubmit = form.handleSubmit(async ({ text, photoIds }) => {
    if (uploading) {
      toast.info("Wait until your photos are uploaded.");
      return;
    }
    try {
      await dispatch(sendCaseMessage({ caseId, text, photoIds })).unwrap();
      form.reset({ text: "", photoIds: [] });
      photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
      setPhotos([]);
    } catch (error) {
      applyServerErrors(form, error);
      toast.error((error as ApiError).message ?? "Your message wasn't sent. Try again.");
    }
  });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void onSubmit();
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData.files);
    if (files.length > 0) {
      event.preventDefault();
      void addPhotos(files);
    }
  };

  return {
    form,
    onSubmit,
    onKeyDown,
    onPaste,
    photos,
    addPhotos,
    removePhoto,
    uploading,
    rejectedCount: photos.filter((photo) => photo.status === "rejected").length,
    sending: form.formState.isSubmitting,
  };
}
