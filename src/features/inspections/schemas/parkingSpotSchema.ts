import { z } from "zod";

/** Check-out of a delivered trip: the pin where the car is, a note, and a photo (required at an airport). */
export const parkingSpotSchema = (photoRequired: boolean) =>
  z
    .object({
      point: z.object({ latitude: z.number(), longitude: z.number() }, { error: "Put the pin where you left the car." }).nullable(),
      note: z.string().trim().max(500, "Keep the note under 500 characters."),
      imageId: z.string(),
    })
    .superRefine((value, ctx) => {
      if (!value.point) {
        ctx.addIssue({ code: "custom", path: ["point"], message: "Put the pin where you left the car." });
      }
      if (photoRequired && !value.imageId) {
        ctx.addIssue({ code: "custom", path: ["imageId"], message: "Take a photo of where you left the car." });
      }
    });

export type ParkingSpotInput = z.infer<ReturnType<typeof parkingSpotSchema>>;
