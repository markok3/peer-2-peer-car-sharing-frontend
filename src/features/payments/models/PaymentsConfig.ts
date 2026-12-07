/** Which payment provider the backend uses (`GET /v1/payments/config`, public). No keys. */
export type PaymentsConfig = {
  provider: "fake" | "stripe";
  settlementCurrency: string;
};
