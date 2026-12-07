import { z } from "zod";
import { MAX_MESSAGE_LENGTH, MAX_MESSAGE_PHOTOS } from "../models/reactions";

/** The chat composer: text (up to 2000 characters), up to 10 uploaded photos, or both; at least one of them. */
export const messageSchema = z
  .object({
    text: z.string().trim().max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`),
    photos: z
      .array(z.object({ imageId: z.string().min(1), previewUrl: z.string() }))
      .max(MAX_MESSAGE_PHOTOS, `Send up to ${MAX_MESSAGE_PHOTOS} photos at a time.`),
  })
  .refine((message) => message.text.length > 0 || message.photos.length > 0, {
    message: "Write a message or add a photo first.",
    path: ["text"],
  });

export type MessageInput = z.infer<typeof messageSchema>;
