import { z } from "zod";

/** The dashboard photo and what it shows. At check-out the odometer cannot be below the reading at pick-up. */
export const dashboardSchema = (minimumKm: number | null) =>
  z.object({
    imageId: z.string({ error: "Take a photo of the dashboard." }).min(1, "Take a photo of the dashboard."),
    odometerKm: z
      .number({ error: "Enter the odometer reading in km." })
      .int("Enter whole kilometres.")
      .min(minimumKm ?? 0, minimumKm ? `At pick-up it showed ${minimumKm.toLocaleString()} km. Enter at least that.` : "Enter the odometer reading in km.")
      .max(2_000_000, "That reading looks too high. Check the odometer."),
    fuelLevelEighths: z.number({ error: "Set the fuel level." }).int().min(0).max(8),
  });

export type DashboardInput = z.infer<ReturnType<typeof dashboardSchema>>;
