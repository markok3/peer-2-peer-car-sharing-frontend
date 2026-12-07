"use client";

import Link from "next/link";
import { LifeBuoy, Plus, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { useSupportCases } from "../hooks/useSupportCases";
import { newSupportCasePath, type SupportSide } from "../models/SupportSide";
import { SafetyNotice } from "./SafetyNotice";
import { SupportCaseListItem } from "./SupportCaseListItem";
import { SupportCasesSkeleton } from "./SupportSkeletons";

/** "Support": my requests (still going, then done), and a way to start a new one. */
export function SupportCasesView({ side }: { side: SupportSide }) {
  const view = useSupportCases();
  const empty = view.active.length === 0 && view.done.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2">Support</h1>
          <p className="text-body-sm text-muted-foreground">
            Ask us anything about your {side === "host" ? "cars, trips and payouts" : "trips and payments"}. We
            answer here and let you know by email.
          </p>
        </div>
        <Button asChild>
          <Link href={newSupportCasePath(side)}>
            <Plus /> New request
          </Link>
        </Button>
      </div>

      <SafetyNotice />

      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>We couldn&apos;t load your requests</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading ? (
        <SupportCasesSkeleton />
      ) : empty ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LifeBuoy />
            </EmptyMedia>
            <EmptyTitle>No requests yet</EmptyTitle>
            <EmptyDescription>
              Something not right with a trip, a payment or your account? Send us a request and a person from our
              team will help.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href={newSupportCasePath(side)}>Contact support</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {view.active.length > 0 && (
            <section className="flex flex-col gap-3" aria-labelledby="support-active">
              <h2 id="support-active" className="text-h4">
                Open
              </h2>
              <ItemGroup className="gap-3">
                {view.active.map((supportCase) => (
                  <SupportCaseListItem key={supportCase.id} supportCase={supportCase} side={side} />
                ))}
              </ItemGroup>
            </section>
          )}
          {view.done.length > 0 && (
            <section className="flex flex-col gap-3" aria-labelledby="support-done">
              <h2 id="support-done" className="text-h4">
                Solved
              </h2>
              <ItemGroup className="gap-3">
                {view.done.map((supportCase) => (
                  <SupportCaseListItem key={supportCase.id} supportCase={supportCase} side={side} />
                ))}
              </ItemGroup>
            </section>
          )}
        </>
      )}
    </div>
  );
}
