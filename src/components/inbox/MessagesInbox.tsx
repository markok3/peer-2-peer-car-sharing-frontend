"use client";

import type { ReactNode } from "react";
import { MessagingLayout } from "@/features/messaging";
import { ContactSupportButton, useSupportInbox } from "@/features/support";

type MessagesInboxProps = { side: "renter" | "host"; className?: string; children: ReactNode };

/**
 * Messages: the trip chats (messaging) and my support requests (support) in one inbox (support v6 slice 4). The two
 * features meet only here: support's rows go into messaging's `section` slot and "Contact support" into its header.
 */
export function MessagesInbox({ side, className, children }: MessagesInboxProps) {
  const support = useSupportInbox(side);
  return (
    <MessagingLayout
      side={side}
      className={className}
      section={support}
      headerAction={<ContactSupportButton side={side} variant="ghost" size="sm" label="Contact support" />}
    >
      {children}
    </MessagingLayout>
  );
}
