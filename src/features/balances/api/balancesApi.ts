"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ApiResult } from "@/lib/api/apiResult";
import type { HostBalance } from "../models/HostBalance";
import type { HostEarning } from "../models/HostEarning";

// Balances (backend module `balances`, docs/payments/payments-v3-plan-stripe-checked.md section 4): the host's side
// of money. Hosts only; the backend always answers for the logged-in host.

export type HostBalanceOverview = { balance: HostBalance; earnings: HostEarning[] };

/** The host's balance and latest earnings, in one call from the browser (server actions run one at a time). */
export async function getHostBalanceOverview(): Promise<ApiResult<HostBalanceOverview>> {
  const [balance, earnings] = await Promise.all([
    callApi<HostBalance>("/v1/balances/me"),
    callApi<HostEarning[]>("/v1/balances/me/earnings"),
  ]);
  if (!balance.ok) return balance;
  if (!earnings.ok) return earnings;
  return { ok: true, data: { balance: balance.data, earnings: earnings.data } };
}
