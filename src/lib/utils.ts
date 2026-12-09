import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge that knows the design system's type scale (globals.css `--text-*`). Without it `text-body-sm` looks
 * like a colour, so `cn("text-muted-foreground", "text-body-sm")` dropped the colour and `cn("text-body-sm",
 * "text-destructive")` dropped the size.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h1", "h2", "h3", "h4", "body-lg", "body", "body-sm", "caption", "label", "price"] },
      ],
    },
  },
});

/** Merge Tailwind class names; later classes win over earlier conflicting ones (shadcn/ui helper). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
