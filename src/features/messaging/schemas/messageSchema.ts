import { z } from "zod";
import { MAX_MESSAGE_LENGTH } from "../models/reactions";

/** The chat composer: one message, 1 to 2000 characters. */
export const messageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write a message first.")
    .max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`),
});

export type MessageInput = z.infer<typeof messageSchema>;
