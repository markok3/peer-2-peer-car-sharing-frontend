"use client";

import { usePathname } from "next/navigation";
import { SupportInboxEmpty } from "../components/SupportInboxEmpty";
import { SupportInboxRow } from "../components/SupportInboxRow";
import { supportCasePath, type SupportSide } from "../models/SupportSide";
import { useSupportCases } from "./useSupportCases";

/**
 * My support requests as rows for the Messages inbox (support v6 slice 4), in the shape of messaging's
 * `InboxSection`: the page passes it into `MessagingLayout`, so neither feature imports the other.
 */
export function useSupportInbox(side: SupportSide) {
  const { cases, loading } = useSupportCases();
  const pathname = usePathname();
  return {
    label: "Support",
    rows: cases.map((supportCase) => ({
      key: `support:${supportCase.id}`,
      lastActivityAt: supportCase.lastActivityAt,
      row: (
        <SupportInboxRow
          supportCase={supportCase}
          side={side}
          selected={pathname === supportCasePath(side, supportCase.id)}
        />
      ),
    })),
    loading,
    unread: cases.filter((supportCase) => supportCase.unread).length,
    empty: <SupportInboxEmpty side={side} />,
  };
}
