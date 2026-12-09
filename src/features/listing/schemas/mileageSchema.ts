import { z } from "zod";
import type { ChangeMileageRequest } from "../models/ListingRequests";

/** Extra mileage v1: the ranges the backend allows (`RentalTerms.MAX_DAILY_MILEAGE_LIMIT`, `MIN/MAX_EXTRA_KM_FEE`). */
export const MAX_DAILY_MILEAGE_LIMIT = 2000;
export const MIN_EXTRA_KM_FEE = 0.05;
export const MAX_EXTRA_KM_FEE = 5;
export const SUGGESTED_DAILY_MILEAGE_LIMIT = "300";
export const SUGGESTED_EXTRA_KM_FEE = "0.25";

/** The mileage fields of a form: unlimited, or a daily allowance and a fee per km over it. */
export const mileageFields = {
  limited: z.boolean(),
  dailyMileageLimit: z.string().trim(),
  extraKmFee: z.string().trim(),
};

type MileageValues = { limited: boolean; dailyMileageLimit: string; extraKmFee: string };

/** The rules of the mileage fields, for a schema that holds them. */
export function refineMileage(values: MileageValues, context: z.RefinementCtx) {
  if (!values.limited) return;
  const limit = Number(values.dailyMileageLimit);
  if (!/^\d{1,4}$/.test(values.dailyMileageLimit) || limit < 1 || limit > MAX_DAILY_MILEAGE_LIMIT) {
    context.addIssue({
      code: "custom",
      path: ["dailyMileageLimit"],
      message: `Enter whole kilometres from 1 to ${MAX_DAILY_MILEAGE_LIMIT}.`,
    });
  }
  const fee = Number(values.extraKmFee.replace(",", "."));
  if (
    !/^\d+([.,]\d{1,2})?$/.test(values.extraKmFee) ||
    fee < MIN_EXTRA_KM_FEE ||
    fee > MAX_EXTRA_KM_FEE
  ) {
    context.addIssue({
      code: "custom",
      path: ["extraKmFee"],
      message: `Enter an amount from ${MIN_EXTRA_KM_FEE.toFixed(2)} to ${MAX_EXTRA_KM_FEE.toFixed(2)}.`,
    });
  }
}

/** The car's mileage on its own page. */
export const mileageSchema = z.object(mileageFields).superRefine(refineMileage);
export type MileageInput = z.input<typeof mileageSchema>;

/** The form's values as the backend's `ChangeMileageRequest`. */
export function toMileageRequest(values: MileageValues, currency: string): ChangeMileageRequest {
  return values.limited
    ? {
        dailyMileageLimit: Number(values.dailyMileageLimit),
        extraKmFee: { amount: Number(values.extraKmFee.replace(",", ".")), currency },
      }
    : { dailyMileageLimit: null, extraKmFee: null };
}

/** A saved car's mileage as form values (suggestions for an unlimited car, so switching it on starts sensibly). */
export function mileageDefaults(terms: { dailyMileageLimit: number | null; extraKmFee: { amount: number } | null } | null | undefined): MileageValues {
  return {
    limited: terms ? terms.dailyMileageLimit !== null : true,
    dailyMileageLimit: terms?.dailyMileageLimit ? String(terms.dailyMileageLimit) : SUGGESTED_DAILY_MILEAGE_LIMIT,
    extraKmFee: terms?.extraKmFee ? terms.extraKmFee.amount.toFixed(2) : SUGGESTED_EXTRA_KM_FEE,
  };
}
