import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type MarketingHeroProps = {
  /** Small pill above the title, such as "For hosts". */
  eyebrow: string;
  title: string;
  description: ReactNode;
  /** Photo behind the panel; without one the panel is plain navy. */
  image?: string;
  /** Buttons under the description. */
  children?: ReactNode;
  /** Shown beside the text from `lg`, below it on smaller screens (a card, a short form). */
  aside?: ReactNode;
};

/** Navy hero panel at the top of the information pages, laid out like the home page hero. */
export function MarketingHero({ eyebrow, title, description, image, children, aside }: MarketingHeroProps) {
  return (
    <section className="mx-auto max-w-page px-4 pt-6 sm:px-6 lg:px-8">
      <div
        className={cn(
          "relative isolate grid gap-8 overflow-hidden rounded-2xl bg-secondary p-6 text-secondary-foreground sm:p-10 lg:p-12",
          aside && "lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center",
          image && "min-h-[360px] content-end sm:min-h-[420px]",
        )}
      >
        {image && (
          <>
            <Image src={image} alt="" fill priority sizes="(min-width: 1240px) 1240px, 100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-secondary via-secondary/70 to-secondary/30 sm:bg-gradient-to-r sm:from-secondary sm:via-secondary/75 sm:to-secondary/10" />
          </>
        )}
        <div className="flex flex-col gap-4">
          <p className="w-fit rounded-full bg-secondary/60 px-3 py-1 text-label text-pink-100 backdrop-blur-sm">{eyebrow}</p>
          <h1 className="max-w-2xl text-h1 md:text-display">{title}</h1>
          <p className="max-w-xl text-body-lg text-secondary-foreground/85">{description}</p>
          {children && <div className="flex flex-wrap gap-3 pt-2">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
