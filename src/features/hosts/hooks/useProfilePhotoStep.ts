"use client";

import { useState } from "react";
import { useImageUpload } from "@/features/media";
import { useHostAccount } from "./useHostAccount";

const ATTEMPTS = 5;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Step "Profile photo": upload one public image, then make it the profile photo. The host account learns about the
 * processed image from Media's event a moment after Media reports it ready, so saving is retried a few times.
 */
export function useProfilePhotoStep() {
  const host = useHostAccount();
  const { upload, uploading, error: uploadError } = useImageUpload("PUBLIC");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    const [image] = await upload([file]);
    if (!image) return;
    if (image.status === "REJECTED") {
      setError(image.rejectionReason ?? "This file could not be used as a photo.");
      return;
    }
    setPreview(image.previewUrl);
    setSaving(true);
    try {
      for (let attempt = 1; ; attempt++) {
        try {
          await host.saveProfilePhoto(image.id);
          host.clearError();
          return;
        } catch (cause) {
          if (attempt >= ATTEMPTS || (cause as { status?: number }).status !== 422) {
            throw cause;
          }
          await sleep(1000);
        }
      }
    } catch (cause) {
      setError((cause as { message?: string }).message ?? "The photo could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return {
    photoUrl: host.account?.profilePhoto?.mediumUrl ?? preview,
    hasPhoto: host.stepsDone.profilePhoto,
    busy: uploading || saving,
    error: error ?? uploadError ?? (attempted && !host.stepsDone.profilePhoto ? "Upload a photo of yourself to continue." : null),
    /** Continue: needs a saved profile photo. */
    submit(onSaved: () => void) {
      setAttempted(true);
      if (host.stepsDone.profilePhoto) onSaved();
    },
    choose,
    initials: `${host.account?.firstName?.[0] ?? ""}${host.account?.lastName?.[0] ?? ""}`,
  };
}
