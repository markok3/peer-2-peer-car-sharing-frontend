import { z } from "zod";

/** "PICKUP", "ADDRESS", or an airport's IATA code. */
export const PICKUP = "PICKUP";
export const ADDRESS = "ADDRESS";

/**
 * Checkout's "Where do you want the car?". For an address, the pin is the point the host drives to; it belongs to the
 * address it was set for (`pin.address`), so editing the address by hand drops it.
 */
export const deliveryChoiceSchema = z
  .object({
    method: z.string(),
    address: z.string().trim().max(300, "Keep the address under 300 characters."),
    pin: z.object({ address: z.string(), latitude: z.number(), longitude: z.number() }).nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.method !== ADDRESS) return;
    if (!value.address) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Enter the address to bring the car to." });
    } else if (!value.pin || value.pin.address !== value.address) {
      ctx.addIssue({
        code: "custom",
        path: ["address"],
        message: "Choose the address from the suggestions, or find it on the map.",
      });
    }
  });

export type DeliveryChoiceValues = z.infer<typeof deliveryChoiceSchema>;
