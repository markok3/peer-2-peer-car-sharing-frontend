import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarketingSectionProps = {
  /** Anchor for links such as /policies#cancellations. */
  id: string;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** A section of an information page: a short heading block, then its content. */
export function MarketingSection({ id, eyebrow, title, description, children, className }: MarketingSectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("flex scroll-mt-24 flex-col gap-8", className)}>
      <div className="flex max-w-2xl flex-col gap-2">
        {eyebrow && <p className="text-label text-primary">{eyebrow}</p>}
        <h2 id={headingId} className="text-h2">
          {title}
        </h2>
        {description && <p className="text-body-lg text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}
