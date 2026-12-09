"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CarFront, CheckCircle2, Clock, LifeBuoy, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { useCaseThread } from "../hooks/useCaseThread";
import { caseStatusView } from "../models/CaseStatus";
import { caseThreadItems } from "../models/caseThreadItems";
import { formatCaseDay, formatCaseTripDays } from "../models/caseTime";
import { topicLabel } from "../models/CaseTopic";
import { supportHome, type SupportSide } from "../models/SupportSide";
import { CaseMessageBubble } from "./CaseMessageBubble";
import { CaseNotice } from "./CaseNotice";
import { CaseReplyBox } from "./CaseReplyBox";
import { ContactSupportButton } from "./ContactSupportButton";
import { RateCaseCard } from "./RateCaseCard";
import { SupportAvatar } from "./SupportAvatar";

type CasePanelProps = {
  side: SupportSide;
  caseId: string;
  /** Shown while the case loads (the page passes the inbox's chat skeleton). */
  fallback: ReactNode;
};

/**
 * A support request in the Messages panel, like a chat: what it's about, the conversation with support (new replies
 * appear within seconds) and the message box. Solved: writing opens it again. Closed: no message box, "Contact
 * support again" opens a new request.
 */
export function CasePanel({ side, caseId, fallback }: CasePanelProps) {
  const view = useCaseThread(caseId);
  const scroller = useRef<HTMLDivElement>(null);
  const lastSequence = view.messages.at(-1)?.sequence ?? 0;

  useEffect(() => {
    const viewport = scroller.current?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }, [lastSequence]);

  if (view.failed) {
    return (
      <div className="p-4">
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>
              {view.notFound
                ? "We couldn't find this request. It may belong to another account."
                : (view.errorMessage ?? "We couldn't load this request.")}
            </span>
            <div className="flex gap-2">
              {!view.notFound && (
                <Button variant="outline" size="sm" onClick={view.retry}>
                  Try again
                </Button>
              )}
              <Button asChild variant="ghost" size="sm">
                <Link href={supportHome(side)}>All support requests</Link>
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  if (!view.supportCase) {
    return fallback;
  }

  const supportCase = view.supportCase;
  const solved = supportCase.status === "SOLVED";
  const closed = supportCase.status === "CLOSED";
  const active = !solved && !closed;
  const tripHref = supportCase.trip
    ? side === "host"
      ? `/host/trips/${supportCase.trip.bookingId}`
      : `/trips/${supportCase.trip.bookingId}`
    : null;

  const context = supportCase.trip
    ? {
        href: tripHref,
        label: `${supportCase.trip.carName ?? "Trip"} · ${formatCaseTripDays(supportCase.trip.startDate, supportCase.trip.endDate)}`,
      }
    : supportCase.listing
      ? {
          // There is no page per car in the host portal: My cars shows its status (and why our team removed it).
          href: side === "host" ? "/host/vehicles" : null,
          label: supportCase.listing.carName ?? "Your car",
        }
      : null;
  const items = caseThreadItems(view.messages);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="icon-sm" className="md:hidden" aria-label="All messages">
          <Link href={supportHome(side)}>
            <ArrowLeft />
          </Link>
        </Button>
        <SupportAvatar />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-body font-semibold" title={supportCase.subject}>
            {supportCase.subject}
          </h2>
          <p className="truncate text-caption text-muted-foreground">
            {caseStatusView(supportCase.status).label} · {topicLabel(supportCase.topic)}
          </p>
        </div>
        <div className="ml-auto flex min-w-0 shrink items-center justify-end gap-2 sm:max-w-[45%]">
          {context &&
            (context.href ? (
              <Button asChild variant="outline" size="sm" className="hidden min-w-0 shrink sm:inline-flex">
                <Link href={context.href}>
                  <CarFront />
                  <span className="truncate">{context.label}</span>
                </Link>
              </Button>
            ) : (
              <Badge variant="neutral-soft" className="hidden min-w-0 shrink sm:inline-flex">
                <CarFront />
                <span className="truncate">{context.label}</span>
              </Badge>
            ))}
          {active && (
            <Button variant="outline" size="sm" className="shrink-0" onClick={view.solve} disabled={view.solving}>
              {view.solving ? <Spinner /> : <CheckCircle2 />}
              <span className="hidden sm:inline">Solved</span>
              <span className="sr-only sm:hidden">My problem is solved</span>
            </Button>
          )}
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <ScrollArea ref={scroller} className="h-full [&_[data-slot=scroll-area-viewport]>div]:!block">
          <div
            className="flex min-h-full min-w-0 flex-col px-3 pb-4 sm:px-5"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            <div className="flex justify-center py-3">
              {view.hasMore ? (
                <Button variant="ghost" size="sm" onClick={view.loadOlder} disabled={view.loadingOlder}>
                  {view.loadingOlder && <Spinner />} Show earlier messages
                </Button>
              ) : (
                <span className="text-caption text-muted-foreground">This is the start of your request</span>
              )}
            </div>
            {context && (
              <div className="flex justify-center sm:hidden">
                {context.href ? (
                  <Button asChild variant="outline" size="sm" className="max-w-full">
                    <Link href={context.href}>
                      <CarFront />
                      <span className="truncate">{context.label}</span>
                    </Link>
                  </Button>
                ) : (
                  <Badge variant="neutral-soft">
                    <CarFront />
                    {context.label}
                  </Badge>
                )}
              </div>
            )}
            <div className="mt-auto flex flex-col">
              {items.map((item) =>
                item.type === "day" ? (
                  <div key={item.key} className="mt-6 mb-2 flex justify-center">
                    <Badge variant="neutral-soft" className="font-normal">
                      {formatCaseDay(item.day)}
                    </Badge>
                  </div>
                ) : item.message.author === "SYSTEM" ? (
                  <CaseNotice
                    key={item.key}
                    text={item.message.text ?? ""}
                    at={item.message.writtenAt}
                    icon={LifeBuoy}
                  />
                ) : (
                  <CaseMessageBubble
                    key={item.key}
                    message={item.message}
                    continued={item.continued}
                    showMeta={item.showMeta}
                  />
                ),
              )}
              {supportCase.status === "PENDING" && (
                <CaseNotice
                  icon={Clock}
                  tone="warning"
                  text="Support is waiting for your answer. If we don't hear from you in 10 days, we'll mark this as solved."
                />
              )}
              {active && supportCase.lastAuthor === "REQUESTER" && (
                <p className="mt-3 text-center text-caption text-muted-foreground">
                  Our team will reply here. We&apos;ll also email you.
                </p>
              )}
              {(supportCase.canRate || supportCase.satisfaction) && (
                <div className="mx-auto mt-4 w-full max-w-md">
                  <RateCaseCard caseId={supportCase.id} satisfaction={supportCase.satisfaction} />
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </div>

      {supportCase.canReply ? (
        <div className="shrink-0">
          {solved && (
            <p className="flex items-center justify-center gap-1.5 border-t bg-success-soft px-3 py-2 text-caption text-success-soft-foreground">
              <CheckCircle2 className="size-4" aria-hidden="true" /> Solved: reply to reopen
            </p>
          )}
          <CaseReplyBox caseId={supportCase.id} solved={solved} />
        </div>
      ) : (
        <div className="flex shrink-0 flex-col items-center gap-2 border-t bg-muted/40 p-3 text-center">
          <p className="flex items-center gap-1.5 text-body-sm text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" />
            {closed ? "This case is closed" : "You can't reply to this request"}
          </p>
          <ContactSupportButton
            side={side}
            bookingId={supportCase.trip?.bookingId ?? null}
            listingId={supportCase.listing?.listingId ?? null}
            label="Contact support again"
          />
        </div>
      )}
    </div>
  );
}
