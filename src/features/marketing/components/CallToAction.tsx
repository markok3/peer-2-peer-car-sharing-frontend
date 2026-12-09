import type { ReactNode } from "react";

type CallToActionProps = {
  title: string;
  description: string;
  /** The buttons: one primary, the rest outline. */
  children: ReactNode;
};

/** Soft pink band near the bottom of an information page with what to do next. */
export function CallToAction({ title, description, children }: CallToActionProps) {
  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-primary/20 bg-primary-soft p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-h3 text-foreground">{title}</h2>
        <p className="text-body-lg text-muted-foreground">{description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">{children}</div>
    </section>
  );
}
