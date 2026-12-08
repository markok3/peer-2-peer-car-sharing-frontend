"use client";

import { useState, type ComponentProps } from "react";
import { LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { SupportSide } from "../models/SupportSide";
import { NewCaseForm } from "./NewCaseForm";

type ContactSupportButtonProps = {
  side: SupportSide;
  /** Attaches one of my trips to the request. */
  bookingId?: string | null;
  /** Attaches one of my cars (hosts). */
  listingId?: string | null;
  label?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
};

/**
 * "Contact support": opens the new-request form in a dialog (inbox header, trip pages, a closed request). Once sent,
 * the request opens in Messages.
 */
export function ContactSupportButton({
  side,
  bookingId = null,
  listingId = null,
  label = "Contact support",
  variant = "outline",
  size = "sm",
  className,
}: ContactSupportButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={cn("w-fit", className)}>
          <LifeBuoy /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Contact support</DialogTitle>
          <DialogDescription>
            {bookingId
              ? "We'll see this trip with your request, so you don't need to explain which one."
              : listingId
                ? "We'll see this car with your request."
                : "Tell us what's going on. A person from our team answers in your Messages."}
          </DialogDescription>
        </DialogHeader>
        <NewCaseForm
          side={side}
          about={{ bookingId, listingId }}
          onOpened={() => setOpen(false)}
          idPrefix="contact-support"
        />
      </DialogContent>
    </Dialog>
  );
}
