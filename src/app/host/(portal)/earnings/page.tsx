import { redirect } from "next/navigation";

/** The sidebar's Earnings: the host's balance, earnings and payouts live in Settings, Payouts. */
export default function EarningsPage() {
  redirect("/host/settings/payouts");
}
