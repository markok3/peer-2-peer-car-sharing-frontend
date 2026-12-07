"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ApiResult } from "@/lib/api/apiResult";
import type { HostBalance } from "../models/HostBalance";
import type { HostEarning } from "../models/HostEarning";
import type { Payout } from "../models/Payout";

// Balances (backend module `balances`, docs/payments/payments-v3-plan-stripe-checked.md section 4): the host's side
// of money. Hosts only; the backend always answers for the logged-in host.

export type HostBalanceOverview = { balance: HostBalance; earnings: HostEarning[]; payouts: Payout[] };

/** The host's balance, latest earnings and payouts, in one call from the browser (server actions run one at a time). */
export async function getHostBalanceOverview(): Promise<ApiResult<HostBalanceOverview>> {
  const [balance, earnings, payouts] = await Promise.all([
    callApi<HostBalance>("/v1/balances/me"),
    callApi<HostEarning[]>("/v1/balances/me/earnings"),
    callApi<Payout[]>("/v1/balances/me/payouts"),
  ]);
  if (!balance.ok) return balance;
  if (!earnings.ok) return earnings;
  if (!payouts.ok) return payouts;
  return { ok: true, data: { balance: balance.data, earnings: earnings.data, payouts: payouts.data } };
}
