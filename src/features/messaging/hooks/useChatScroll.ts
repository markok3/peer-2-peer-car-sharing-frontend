"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type ChatScrollOptions = {
  /** The conversation on screen: the view starts at the bottom again when it changes. */
  conversationId: string;
  /** Whether the first page is loaded. */
  ready: boolean;
  /** Keys of the first and last rows: older pages change the first, new messages the last. */
  firstKey: string | undefined;
  lastKey: string | undefined;
  /** The last row is mine (I just sent it): always scroll to it. */
  lastIsMine: boolean;
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  /** The bottom of the chat is on screen and the tab is visible (move the read marker). */
  onBottomVisible: () => void;
};

const BOTTOM_SLACK_PX = 48;
const VIEWPORT = '[data-slot="scroll-area-viewport"]';

/**
 * Scrolling of a chat, after allchat's `useChatScrollAndPagination`:
 * - starts at the newest message;
 * - loads the previous page when the top sentinel comes near the screen, and keeps the view still by pinning the row
 *   that was first on screen (measure its position before, shift `scrollTop` by the difference after);
 * - follows new messages only when the bottom was on screen (or when the new message is mine);
 * - tells whether the bottom is on screen, for the scroll-to-bottom button and read receipts.
 */
export function useChatScroll(options: ChatScrollOptions) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);

  const latest = useRef(options);
  const atBottomRef = useRef(true);
  const anchor = useRef<{ key: string; top: number } | null>(null);
  const startedFor = useRef<string | null>(null);
  const previousLastKey = useRef<string | undefined>(undefined);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    latest.current = options;
  });

  const viewport = () => rootRef.current?.querySelector<HTMLElement>(VIEWPORT) ?? null;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const element = viewport();
    element?.scrollTo({ top: element.scrollHeight, behavior });
  }, []);

  const seeBottomIfVisible = useCallback(() => {
    if (atBottomRef.current && document.visibilityState === "visible") {
      latest.current.onBottomVisible();
    }
  }, []);

  // Track whether the bottom is on screen.
  useEffect(() => {
    const element = viewport();
    if (!element || !options.ready) {
      return;
    }
    element.style.overflowAnchor = "none";
    const onScroll = () => {
      const bottom = element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_SLACK_PX;
      atBottomRef.current = bottom;
      setAtBottom(bottom);
      seeBottomIfVisible();
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", seeBottomIfVisible);
    return () => {
      element.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", seeBottomIfVisible);
    };
  }, [options.ready, seeBottomIfVisible]);

  // Stay at the bottom when the rows grow under it (a reaction, a wrapped line, an image loading).
  useEffect(() => {
    const content = viewport()?.firstElementChild;
    if (!content || !options.ready) {
      return;
    }
    const resizes = new ResizeObserver(() => {
      if (atBottomRef.current && !anchor.current) {
        scrollToBottom("instant");
      }
    });
    resizes.observe(content);
    return () => resizes.disconnect();
  }, [options.ready, options.conversationId, scrollToBottom]);

  // Start at the newest message when a conversation's first page is shown.
  useLayoutEffect(() => {
    if (!options.ready || startedFor.current === options.conversationId) {
      return;
    }
    startedFor.current = options.conversationId;
    previousLastKey.current = options.lastKey;
    atBottomRef.current = true;
    scrollToBottom("instant");
    seeBottomIfVisible();
  }, [options.ready, options.conversationId, options.lastKey, scrollToBottom, seeBottomIfVisible]);

  // Load older messages when the top sentinel comes near the screen.
  useEffect(() => {
    const element = viewport();
    const sentinel = topRef.current;
    if (!element || !sentinel || !options.ready) {
      return;
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        const current = latest.current;
        if (!entries.some((entry) => entry.isIntersecting) || !current.hasMore || current.loadingOlder) {
          return;
        }
        const first = current.firstKey
          ? element.querySelector<HTMLElement>(`[data-chat-key="${current.firstKey}"]`)
          : null;
        anchor.current = first && current.firstKey ? { key: current.firstKey, top: first.getBoundingClientRect().top } : null;
        current.onLoadOlder();
      },
      { root: element, rootMargin: "300px 0px 0px 0px" },
    );
    watcher.observe(sentinel);
    observer.current = watcher;
    return () => watcher.disconnect();
  }, [options.ready, options.conversationId]);

  // An older page was added above: keep the row that was first on screen where it was.
  useLayoutEffect(() => {
    const element = viewport();
    const pinned = anchor.current;
    if (!element || !pinned || pinned.key === options.firstKey) {
      return;
    }
    const row = element.querySelector<HTMLElement>(`[data-chat-key="${pinned.key}"]`);
    if (row) {
      void element.offsetHeight; // force layout (Safari)
      element.scrollTop += row.getBoundingClientRect().top - pinned.top;
    }
    anchor.current = null;
    // Watch the sentinel again: when the page was short it may still be on screen.
    const sentinel = topRef.current;
    if (observer.current && sentinel) {
      observer.current.unobserve(sentinel);
      observer.current.observe(sentinel);
    }
  }, [options.firstKey]);

  // A new message at the bottom: follow it if the bottom was on screen or it is mine.
  useLayoutEffect(() => {
    const previous = previousLastKey.current;
    previousLastKey.current = options.lastKey;
    if (!options.ready || !previous || previous === options.lastKey) {
      return;
    }
    if (atBottomRef.current || options.lastIsMine) {
      atBottomRef.current = true;
      scrollToBottom(options.lastIsMine ? "instant" : "smooth");
      seeBottomIfVisible();
    }
  }, [options.ready, options.lastKey, options.lastIsMine, scrollToBottom, seeBottomIfVisible]);

  return { rootRef, topRef, atBottom, scrollToBottom };
}
