import { Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Under my message: one tick when it is sent, two pink ticks once the other side has read it. */
export function ReadReceipt({ read }: { read: boolean }) {
  return read ? (
    <CheckCheck className="size-3.5 text-primary" aria-label="Read" />
  ) : (
    <Check className={cn("size-3.5 text-muted-foreground")} aria-label="Sent" />
  );
}
