import { z } from "zod";

/**
 * Blocking days on the host calendar: the first and the last blocked day (both blocked; the backend's end is the
 * day after) and an optional note only the host sees.
 */
export function blockDatesSchema(today: string) {
  return z
    .object({
      firstDay: z.string().min(1, "Choose the first day."),
      lastDay: z.string().min(1, "Choose the last day."),
      note: z.string().trim().max(200, "Keep the note under 200 characters."),
    })
    .superRefine(({ firstDay, lastDay }, ctx) => {
      if (firstDay && firstDay < today) {
        ctx.addIssue({ code: "custom", path: ["firstDay"], message: "Days in the past can't be blocked." });
      }
      if (firstDay && lastDay && lastDay < firstDay) {
        ctx.addIssue({ code: "custom", path: ["lastDay"], message: "The last day can't be before the first day." });
      }
    });
}

export type BlockDatesInput = z.infer<ReturnType<typeof blockDatesSchema>>;
