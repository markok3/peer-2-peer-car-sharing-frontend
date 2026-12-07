"use client";

import { Suspense } from "react";
import { useInbox } from "../hooks/useInbox";
import { useRealtimeMessaging } from "../hooks/useRealtimeMessaging";
import type { MessagingSide } from "../models/messagingSide";

/**
 * Messaging on every page while a renter or host is signed in: keeps the real-time connection open and the inbox
 * loaded, so a chat a booking opens, new messages and unread counts arrive wherever the user is (toasts and badges).
 * Renders nothing. Mounted by the host portal layout and the renter site's account menu (renter logins only).
 * Wrapped in its own Suspense: it reads the current path, which is only known at request time.
 */
export function MessagingLive({ side }: { side: MessagingSide }) {
  return (
    <Suspense fallback={null}>
      <LiveConnection side={side} />
    </Suspense>
  );
}

function LiveConnection({ side }: { side: MessagingSide }) {
  useRealtimeMessaging(side);
  useInbox();
  return null;
}
