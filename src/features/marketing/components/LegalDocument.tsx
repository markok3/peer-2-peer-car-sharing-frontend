import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import type { LegalSection } from "../models/LegalSection";

type LegalDocumentProps = {
  title: string;
  /** "9 December 2026". */
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
};

/** Terms and Privacy: numbered sections with an "On this page" list that stays beside them on large screens. */
export function LegalDocument({ title, updated, intro, sections }: LegalDocumentProps) {
  return (
    <div className="mx-auto grid max-w-page gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-8">
      <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-label text-foreground">On this page</p>
        <ol className="flex flex-col gap-2 border-l pl-4">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-body-sm text-muted-foreground hover:text-foreground">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <article className="flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="text-h1">{title}</h1>
          <p className="text-body-sm text-muted-foreground">Last updated {updated}</p>
          <div className="text-body-lg text-muted-foreground">{intro}</div>
        </header>
        <Separator />
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="flex scroll-mt-24 flex-col gap-3">
            <h2 id={`${section.id}-heading`} className="text-h4">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-body">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="flex list-disc flex-col gap-2 pl-6 text-body marker:text-primary">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}
