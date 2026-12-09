import type { ComponentProps } from "react";
import type { Button } from "@/components/ui/button";
import type { SupportSide } from "../models/SupportSide";
import { ContactSupportButton } from "./ContactSupportButton";

type GetHelpButtonProps = {
  side: SupportSide;
  bookingId?: string;
  /** Default size, to match "Message host" / "Message renter" beside it on the trip page. */
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
};

/** "Get help with this trip": the support form in a dialog, with the trip already attached. */
export function GetHelpButton({ side, bookingId, size = "default", className }: GetHelpButtonProps) {
  return (
    <ContactSupportButton
      side={side}
      bookingId={bookingId}
      label={bookingId ? "Get help with this trip" : "Contact support"}
      size={size}
      className={className}
    />
  );
}
