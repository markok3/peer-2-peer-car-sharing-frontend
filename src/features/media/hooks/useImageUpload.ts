"use client";

import { useCallback, useState } from "react";
import { unwrap } from "@/lib/api/apiResult";
import { completeImageUpload, getImages, requestImageUploads } from "../api/mediaApi";
import type { UploadedImage } from "../models/UploadedImage";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILES = 20;
const POLL_INTERVAL_MS = 1000;
const POLL_ATTEMPTS = 60;

const RETRY_ATTEMPTS = 5;
const RETRY_DELAY_MS = 2000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The API or Media is briefly unavailable (restarting, too many requests): worth asking again shortly. */
function isTransient(cause: unknown) {
  const status = (cause as { status?: number })?.status;
  return status === 429 || status === 502 || status === 503 || status === 504;
}

/** Calls again after a short pause while the answer is transient; any other error fails at once. */
async function withRetries<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (cause) {
      if (attempt >= RETRY_ATTEMPTS || !isTransient(cause)) {
        throw cause;
      }
      await sleep(RETRY_DELAY_MS * attempt);
    }
  }
}

/**
 * Uploads images through the Media module and waits until Media has processed them: tickets for all files at once,
 * each file PUT straight to storage, completion, then polling until every image is READY or REJECTED.
 * Asking for tickets and completing are retried a few times on 429/502/503/504, and polling keeps going through
 * them, so a short outage of Media (a restart) delays the photos instead of losing them.
 * Business hook used by one screen at a time, so it calls the api/ service directly.
 */
export function useImageUpload(access: "PUBLIC" | "PRIVATE" = "PUBLIC") {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (files: File[]): Promise<UploadedImage[]> => {
      const picked = files.filter((file) => ACCEPTED_TYPES.includes(file.type)).slice(0, MAX_FILES);
      if (picked.length === 0) {
        setError("Choose JPEG, PNG or WebP images.");
        return [];
      }
      setUploading(true);
      setError(null);
      try {
        const tickets = await withRetries(() =>
          unwrap(requestImageUploads(access, picked.map((file) => ({ contentType: file.type, sizeBytes: file.size })))),
        );
        await Promise.all(
          tickets.map(async (ticket, index) => {
            const response = await fetch(ticket.uploadUrl, {
              method: ticket.method,
              headers: ticket.headers,
              body: picked[index],
            });
            if (!response.ok) {
              throw { status: response.status, error: "Upload failed", message: "A photo could not be uploaded." };
            }
            await withRetries(() => unwrap(completeImageUpload(ticket.imageId)));
          }),
        );
        const ids = tickets.map((ticket) => ticket.imageId);
        for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt++) {
          let images;
          try {
            images = await unwrap(getImages(ids));
          } catch (cause) {
            if (!isTransient(cause)) {
              throw cause;
            }
            await sleep(POLL_INTERVAL_MS);
            continue;
          }
          if (images.every((image) => image.status === "READY" || image.status === "REJECTED")) {
            return tickets.map((ticket, index) => {
              const image = images.find((candidate) => candidate.id === ticket.imageId);
              return {
                id: ticket.imageId,
                status: image?.status === "READY" ? "READY" : "REJECTED",
                rejectionReason: image?.rejectionReason ?? null,
                previewUrl: URL.createObjectURL(picked[index]),
              };
            });
          }
          await sleep(POLL_INTERVAL_MS);
        }
        throw { status: 0, error: "Timeout", message: "Processing the photos takes longer than usual. Try again." };
      } catch (cause) {
        const message = (cause as { message?: string })?.message ?? "Upload failed.";
        setError(message);
        return [];
      } finally {
        setUploading(false);
      }
    },
    [access],
  );

  return { upload, uploading, error };
}
