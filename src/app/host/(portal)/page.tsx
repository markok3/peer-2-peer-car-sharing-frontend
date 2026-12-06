import type { Metadata } from "next";
import Link from "next/link";
import { Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export const metadata: Metadata = {
  title: "Host dashboard",
};

/** Host portal home. Placeholder until the host dashboard (onboarding, upcoming trips, earnings) is built. */
export default function HostDashboardPage() {
  return (
    <>
      <h1 className="text-h2">Dashboard</h1>
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Car />
          </EmptyMedia>
          <EmptyTitle>No cars listed yet</EmptyTitle>
          <EmptyDescription>
            Add a payout account and accept the host agreement, then list your first car.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/host/vehicles/new">List a car</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </>
  );
}
