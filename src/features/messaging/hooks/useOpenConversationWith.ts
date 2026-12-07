"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store/hooks";
import { conversationPath, type MessagingSide } from "../models/messagingSide";
import { findConversationWith } from "../store/messagingThunks";

/**
 * Opens my conversation with a host or renter (from a trip page: `/inbox?with=<id>`). Conversations open when a
 * booking is made, so there is one for every trip; if not, the inbox says so.
 */
export function useOpenConversationWith(side: MessagingSide, counterpartId: string) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    dispatch(findConversationWith(counterpartId))
      .unwrap()
      .then((conversation) => {
        if (active) {
          router.replace(conversationPath(side, conversation.id));
        }
      })
      .catch(() => {
        if (active) {
          setMissing(true);
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch, router, side, counterpartId]);

  return { missing };
}
