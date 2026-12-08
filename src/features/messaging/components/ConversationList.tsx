"use client";

import { Fragment, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { MessagesSquare } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInbox } from "../hooks/useInbox";
import { filterFromParam, type InboxFilter, type InboxRow, type InboxSection } from "../models/InboxSection";
import type { MessagingSide } from "../models/messagingSide";
import { ConversationListItem } from "./ConversationListItem";
import { ConversationListSkeleton } from "./MessagingSkeletons";

type ConversationListProps = {
  side: MessagingSide;
  selectedId: string | null;
  /** Rows of another kind shown with the chats under a filter of their own (support requests). */
  section?: InboxSection;
  /** Next to the "Messages" title ("Contact support"). */
  headerAction?: ReactNode;
};

const newestFirst = (a: InboxRow, b: InboxRow) => Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt);

/**
 * The inbox: my conversations and, when the page adds them, my support requests, newest activity first. Filters
 * (All, Trips, Support) start from `?filter=` and follow it when a link changes it.
 */
export function ConversationList({ side, selectedId, section, headerAction }: ConversationListProps) {
  const inbox = useInbox();
  const param = filterFromParam(useSearchParams().get("filter"));
  const [filter, setFilter] = useState<InboxFilter>(param ?? "all");
  const [seenParam, setSeenParam] = useState(param);
  if (param !== seenParam) {
    // A link changed ?filter= while the inbox stayed open (the list lives in the layout): follow it.
    setSeenParam(param);
    if (param) {
      setFilter(param);
    }
  }
  const shown: InboxFilter = section ? filter : "trips";

  const chats: InboxRow[] =
    shown === "section"
      ? []
      : inbox.conversations.map((conversation) => ({
          key: conversation.id,
          lastActivityAt: conversation.lastActivityAt,
          row: (
            <ConversationListItem conversation={conversation} side={side} selected={conversation.id === selectedId} />
          ),
        }));
  const others = section && shown !== "trips" ? section.rows : [];
  const rows = [...chats, ...others].sort(newestFirst);
  const loading =
    rows.length === 0 && ((shown !== "section" && inbox.loading) || (shown !== "trips" && Boolean(section?.loading)));
  const failed = shown !== "section" ? inbox.errorMessage : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <h1 className="text-h4">Messages</h1>
        {headerAction && <div className="ml-auto">{headerAction}</div>}
      </div>
      {section && (
        <Tabs value={filter} onValueChange={(value) => setFilter(value as InboxFilter)} className="border-b p-2">
          <TabsList className="w-full">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="trips">Trips</TabsTrigger>
            <TabsTrigger value="section">
              {section.label}
              {section.unread > 0 && (
                <Badge className="h-5 min-w-5 rounded-full px-1.5 tabular-nums" aria-label={`${section.unread} with news`}>
                  {section.unread > 99 ? "99+" : section.unread}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      {failed && (
        <div className="p-4">
          <Alert variant="error">
            <AlertDescription className="flex flex-col items-start gap-2">
              <span>{failed}</span>
              <Button variant="outline" size="sm" onClick={inbox.retry}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}
      {loading ? (
        <ConversationListSkeleton />
      ) : rows.length > 0 ? (
        <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:!block">
          {/* The ScrollArea class above undoes Radix's table layout of the viewport, which stops previews from truncating. */}
          <nav aria-label="Conversations" className="flex flex-col gap-0.5 p-2">
            {rows.map((row) => (
              <Fragment key={row.key}>{row.row}</Fragment>
            ))}
          </nav>
        </ScrollArea>
      ) : failed ? null : shown === "section" && section ? (
        <div className="flex min-h-0 flex-1 flex-col">{section.empty}</div>
      ) : (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessagesSquare />
            </EmptyMedia>
            <EmptyTitle>No messages yet</EmptyTitle>
            <EmptyDescription>
              {side === "renter"
                ? "When you book a car, a chat with its host opens here."
                : "When a renter books one of your cars, a chat with them opens here."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
