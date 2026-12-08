import type { SupportSide } from "../models/SupportSide";
import { ContactSupportButton } from "./ContactSupportButton";

type GetHelpButtonProps = { side: SupportSide; bookingId?: string; className?: string };

/** "Get help with this trip": the support form in a dialog, with the trip already attached. */
export function GetHelpButton({ side, bookingId, className }: GetHelpButtonProps) {
  return (
    <ContactSupportButton
      side={side}
      bookingId={bookingId}
      label={bookingId ? "Get help with this trip" : "Contact support"}
      className={className}
    />
  );
}
