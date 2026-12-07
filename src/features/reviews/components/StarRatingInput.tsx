"use client";

import { Star } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { starWords } from "../models/reviewCategories";

type StarRatingInputProps = {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  invalid?: boolean;
  label: string;
};

/**
 * Choosing 1 to 5 stars: shadcn's `ToggleGroup` (single choice) with a star per item, filled up to the choice, and the
 * word for it ("Great"). Arrow keys move between the stars.
 */
export function StarRatingInput({ id, value, onChange, onBlur, invalid, label }: StarRatingInputProps) {
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup
        id={id}
        type="single"
        size="sm"
        value={value > 0 ? String(value) : ""}
        onValueChange={(next) => next && onChange(Number(next))}
        onBlur={onBlur}
        aria-label={label}
        aria-invalid={invalid}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <ToggleGroupItem
            key={star}
            value={String(star)}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            className="data-[state=on]:bg-transparent hover:bg-transparent"
          >
            <Star
              className={cn(
                "size-6 transition-colors",
                star <= value ? "fill-primary text-primary" : "text-muted-foreground/50",
              )}
            />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="min-w-12 text-body-sm text-muted-foreground">{value > 0 ? starWords[value] : ""}</span>
    </div>
  );
}
