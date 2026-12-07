"use client";

import { useCallback, type FormEvent } from "react";
import { useHostAccount } from "./useHostAccount";

/**
 * Step "Payout": done once the host's payout account is ready. The account itself lives in feature `balances`; when
 * it becomes ready the host account is read again, so the step is ticked and the host can be activated.
 */
export function usePayoutStep(onContinue: () => void) {
  const host = useHostAccount();
  const { load } = host;
  const onReady = useCallback(() => {
    load().catch(() => undefined);
  }, [load]);
  return {
    onReady,
    ready: host.stepsDone.payout,
    busy: host.busy,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (host.stepsDone.payout) onContinue();
    },
  };
}
