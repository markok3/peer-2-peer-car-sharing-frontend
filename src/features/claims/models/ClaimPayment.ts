/** How the renter's payment of what they owe stands (backend `ClaimPaymentResponse`, claims v2). */
export type ClaimPayment = {
  status: "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID";
  amount: number;
  currency: string;
  paidAt: string | null;
};
