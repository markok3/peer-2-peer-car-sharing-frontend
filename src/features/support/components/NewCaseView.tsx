import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supportHome, type SupportSide } from "../models/SupportSide";
import { NewCaseForm } from "./NewCaseForm";

type NewCaseViewProps = { side: SupportSide; bookingId: string | null; listingId?: string | null };

/**
 * "Contact support" as a page, for links from emails and other pages (a trip or a car attached). In the app the same
 * form opens in a dialog (`ContactSupportButton`).
 */
export function NewCaseView({ side, bookingId, listingId = null }: NewCaseViewProps) {
  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href={supportHome(side)}>
          <ArrowLeft /> Messages
        </Link>
      </Button>
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Contact support</h1>
        <p className="text-body-sm text-muted-foreground">
          {bookingId
            ? "We'll see this trip with your request, so you don't need to explain which one."
            : listingId
              ? "We'll see this car with your request. Someone who didn't make the first decision looks at it again."
              : "Tell us what's going on. A person from our team answers in your Messages."}
        </p>
      </div>
      <Card>
        <CardContent>
          <NewCaseForm side={side} about={{ bookingId, listingId }} />
        </CardContent>
      </Card>
    </div>
  );
}
