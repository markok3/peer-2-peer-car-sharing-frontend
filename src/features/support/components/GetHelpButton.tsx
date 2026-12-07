import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { newSupportCasePath, type SupportSide } from "../models/SupportSide";

type GetHelpButtonProps = { side: SupportSide; bookingId?: string; className?: string };

/** "Get help with this trip": opens the support form with the trip already attached. */
export function GetHelpButton({ side, bookingId, className }: GetHelpButtonProps) {
  return (
    <Button asChild variant="outline" size="sm" className={cn("w-fit", className)}>
      <Link href={newSupportCasePath(side, bookingId)}>
        <LifeBuoy /> {bookingId ? "Get help with this trip" : "Contact support"}
      </Link>
    </Button>
  );
}
