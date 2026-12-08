"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Car, CheckCircle2, RotateCw, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { useCaseThread } from "../hooks/useCaseThread";
import { topicLabel } from "../models/CaseTopic";
import { supportHome, type SupportSide } from "../models/SupportSide";
import { CaseMessageBubble } from "./CaseMessageBubble";
import { CaseReplyBox } from "./CaseReplyBox";
import { CaseStatusBadge } from "./CaseStatusBadge";
import { RateCaseCard } from "./RateCaseCard";
import { CaseViewSkeleton } from "./SupportSkeletons";

const tripDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00`));

/**
 * One request: what it's about, the conversation with support (new replies appear within seconds), the message box,
 * "My problem is solved" while it's open, and the rating once it's solved.
 */
export function CaseView({ side, caseId }: { side: SupportSide; caseId: string }) {
  const view = useCaseThread(caseId);
  const bottom = useRef<HTMLDivElement>(null);
  const lastSequence = view.messages.at(-1)?.sequence ?? 0;

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [lastSequence]);

  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={supportHome(side)}>
        <ArrowLeft /> Support
      </Link>
    </Button>
  );

  if (view.failed) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>{view.notFound ? "We couldn't find this request" : "We couldn't load this request"}</EmptyTitle>
            <EmptyDescription>
              {view.notFound ? "It may belong to another account." : view.errorMessage}
            </EmptyDescription>
          </EmptyHeader>
          {!view.notFound && (
            <EmptyContent>
              <Button variant="outline" onClick={view.retry}>
                <RotateCw /> Try again
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </div>
    );
  }
  if (!view.supportCase) {
    return <CaseViewSkeleton />;
  }

  const supportCase = view.supportCase;
  const solved = supportCase.status === "SOLVED";
  const closed = supportCase.status === "CLOSED";
  const active = !solved && !closed;

  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-2">
        <CaseStatusBadge status={supportCase.status} />
        <h1 className="text-h2 wrap-anywhere">{supportCase.subject}</h1>
        <p className="flex flex-wrap items-center gap-x-2 text-body-sm text-muted-foreground">
          <span>{topicLabel(supportCase.topic)}</span>
          {supportCase.trip && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-4" aria-hidden="true" />
              {supportCase.trip.carName ?? "Trip"}, {tripDate(supportCase.trip.startDate)} to{" "}
              {tripDate(supportCase.trip.endDate)}
            </span>
          )}
          {supportCase.listing && (
            <span className="inline-flex items-center gap-1">
              <Car className="size-4" aria-hidden="true" />
              {supportCase.listing.carName ?? "Your car"}
            </span>
          )}
          {supportCase.agentFirstName && <span>· {supportCase.agentFirstName} from support is on it</span>}
        </p>
        {supportCase.trip && (
          <Button asChild variant="link" size="sm" className="h-auto w-fit p-0">
            <Link
              href={
                side === "host" ? `/host/trips/${supportCase.trip.bookingId}` : `/trips/${supportCase.trip.bookingId}`
              }
            >
              Open the trip
            </Link>
          </Button>
        )}
      </div>

      {supportCase.status === "PENDING" && (
        <Alert variant="warning">
          <AlertDescription>
            Support is waiting for your answer. If we don&apos;t hear from you in 10 days, we&apos;ll mark this as
            solved.
          </AlertDescription>
        </Alert>
      )}

      <section aria-label="Conversation with support" className="flex flex-col overflow-hidden rounded-xl border">
        <div className="flex flex-col gap-3 p-4">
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
          <div ref={bottom} />
        </div>
        {supportCase.canReply ? (
          <CaseReplyBox caseId={supportCase.id} solved={solved} />
        ) : (
          <p className="border-t bg-muted/40 p-3 text-center text-body-sm text-muted-foreground">
            This request is closed. Need more help?{" "}
            <Link href={`${supportHome(side)}/new`} className="font-medium text-primary underline-offset-4 hover:underline">
              Send a new request
            </Link>
          </p>
        )}
      </section>

      {active && (
        <Button variant="outline" className="w-fit" onClick={view.solve} disabled={view.solving}>
          {view.solving ? <Spinner /> : <CheckCircle2 />} My problem is solved
        </Button>
      )}

      {(supportCase.canRate || supportCase.satisfaction) && (
        <RateCaseCard caseId={supportCase.id} satisfaction={supportCase.satisfaction} />
      )}
    </div>
  );
}
