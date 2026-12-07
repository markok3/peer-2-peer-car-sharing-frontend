"use client";

import { useState } from "react";
import { SmilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { REACTIONS } from "../models/reactions";

type ReactionPickerProps = {
  /** My current reaction on the message, shown as selected. */
  current: string | null;
  onPick: (emoji: string) => void;
  className?: string;
};

/** The smiley next to a message: opens the six reactions. Picking mine again takes it back. */
export function ReactionPicker({ current, onPick, className }: ReactionPickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-sm" className={cn("rounded-full text-muted-foreground", className)} aria-label="React">
              <SmilePlus />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>React</TooltipContent>
      </Tooltip>
      <PopoverContent side="top" className="flex w-auto gap-1 rounded-full p-1.5">
        {REACTIONS.map((emoji) => (
          <Button
            key={emoji}
            variant="ghost"
            size="icon"
            aria-pressed={current === emoji}
            aria-label={`React with ${emoji}`}
            className={cn("rounded-full text-xl transition-transform hover:scale-110", current === emoji && "bg-primary-soft")}
            onClick={() => {
              onPick(emoji);
              setOpen(false);
            }}
          >
            {emoji}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
