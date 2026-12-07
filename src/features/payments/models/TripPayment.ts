import type { Money } from "./Money";

export type TripPaymentStatus = "AUTHORIZED" | "CAPTURED" | "PARTLY_REFUNDED" | "REFUNDED" | "VOIDED" | "FAILED";

/** One trip's payment in the renter's history (planned `GET /v1/payments/me/trip-payments`). */
export type TripPayment = {
  id: string;
  bookingId: string | null;
  carName: string;
  startDate: string;
  endDate: string;
  amount: Money;
  refunded: Money;
  status: TripPaymentStatus;
  card: { brand: string; last4: string } | null;
  createdAt: string;
};

export type TripPaymentView = TripPayment & { dates: string; total: string; refundedLabel: string | null; cardLabel: string };
