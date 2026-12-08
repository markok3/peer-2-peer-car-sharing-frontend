"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Car, CheckCircle2, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCaseThread } from "../hooks/useCaseThread";
import { caseStatusView } from "../models/CaseStatus";
import { topicLabel } from "../models/CaseTopic";
import { supportHome, type SupportSide } from "../models/SupportSide";
import { CaseMessageBubble } from "./CaseMessageBubble";
import { CaseReplyBox } from "./CaseReplyBox";
import { ContactSupportButton } from "./ContactSupportButton";
import { RateCaseCard } from "./RateCaseCard";
import { SupportAvatar } from "./SupportAvatar";

const tripDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00`));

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
    const element = scroller.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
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

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="icon-sm" className="md:hidden" aria-label="All messages">
          <Link href={supportHome(side)}>
            <ArrowLeft />
          </Link>
        </Button>
        <SupportAvatar />
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-body font-semibold">{supportCase.subject}</h2>
          <p className="truncate text-caption text-muted-foreground">
            {caseStatusView(supportCase.status).label} · {topicLabel(supportCase.topic)}
            {supportCase.agentFirstName ? ` · ${supportCase.agentFirstName} from support` : ""}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {active && (
            <Button variant="outline" size="sm" onClick={view.solve} disabled={view.solving}>
              {view.solving ? <Spinner /> : <CheckCircle2 />}
              <span className="hidden sm:inline">Problem solved</span>
              <span className="sr-only sm:hidden">My problem is solved</span>
            </Button>
          )}
        </div>
      </div>

      <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {supportCase.status === "PENDING" && (
          <Alert variant="warning">
            <AlertDescription>
              Support is waiting for your answer. If we don&apos;t hear from you in 10 days, we&apos;ll mark this as
              solved.
            </AlertDescription>
          </Alert>
        )}
        {supportCase.trip && tripHref && (
          <p className="flex flex-wrap items-center justify-center gap-x-2 self-center text-center text-caption text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              About {supportCase.trip.carName ?? "your trip"}, {tripDate(supportCase.trip.startDate)} to{" "}
              {tripDate(supportCase.trip.endDate)}
            </span>
            <Link href={tripHref} className="font-medium text-primary underline-offset-4 hover:underline">
              Open the trip
            </Link>
          </p>
        )}
        {supportCase.listing && (
          <p className="inline-flex items-center gap-1 self-center text-caption text-muted-foreground">
            <Car className="size-3.5" aria-hidden="true" />
            About {supportCase.listing.carName ?? "your car"}
          </p>
        )}
        {view.hasMore && (
          <Button variant="ghost" size="sm" className="self-center" onClick={view.loadOlder} disabled={view.loadingOlder}>
            {view.loadingOlder && <Spinner />} Show earlier messages
          </Button>
        )}
        {view.messages.map((message) => (
          <CaseMessageBubble key={message.id} message={message} />
        ))}
        {active && supportCase.lastAuthor === "REQUESTER" && (
          <p className="self-center text-caption text-muted-foreground">
            Our team will reply here. We&apos;ll also email you.
          </p>
        )}
        {(supportCase.canRate || supportCase.satisfaction) && (
          <RateCaseCard caseId={supportCase.id} satisfaction={supportCase.satisfaction} />
        )}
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
