import { HOST_SHARE_PERCENT, PLATFORM_FEE_PERCENT } from "../data/hostFees";

/** What a month of trips at one daily price would earn a host, in whole euros. */
export type EarningsEstimate = {
  tripIncome: number;
  platformFee: number;
  monthly: number;
  yearly: number;
};

/** Price × booked days, less the platform fee. An estimate only: Balances computes the real earnings per trip. */
export function estimateEarnings(dailyPrice: number, bookedDays: number): EarningsEstimate {
  const tripIncome = dailyPrice * bookedDays;
  const platformFee = Math.round((tripIncome * PLATFORM_FEE_PERCENT) / 100);
  const monthly = Math.round((tripIncome * HOST_SHARE_PERCENT) / 100);
  return { tripIncome, platformFee, monthly, yearly: monthly * 12 };
}
