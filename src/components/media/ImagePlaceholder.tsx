import type { LucideIcon } from "lucide-react";
import { CarFront } from "lucide-react";
import { cn } from "@/lib/utils";

type ImagePlaceholderProps = {
  icon?: LucideIcon;
  /** Optional caption under the icon, e.g. "Photo 2". */
  label?: string;
  /** "muted": grey block for cards. "navy": dark block for hero and banners. */
  tone?: "muted" | "navy";
  className?: string;
};

/** Neutral stand-in for a photo until real images are uploaded. Fills its parent. */
export function ImagePlaceholder({ icon: Icon = CarFront, label, tone = "muted", className }: ImagePlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label ?? "Image placeholder"}
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-2",
        tone === "muted"
          ? "bg-gradient-to-br from-muted to-accent text-muted-foreground/60"
          : "bg-gradient-to-br from-midnight-800 to-secondary text-secondary-foreground/25",
        className,
      )}
    >
      <Icon className="size-1/4 max-h-24 max-w-24" strokeWidth={1.25} aria-hidden />
      {label && <span className="text-caption">{label}</span>}
    </div>
  );
}
