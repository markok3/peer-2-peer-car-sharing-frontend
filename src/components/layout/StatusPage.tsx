import type { ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

type StatusPageProps = {
  icon: ReactNode;
  /** Small line above the title, such as "Error 404". */
  eyebrow: string;
  title: string;
  description: ReactNode;
  /** The buttons. */
  children: ReactNode;
};

/** Full-page 404 and error screen: the logo on top, then an icon, a title, a sentence and what to do next. */
export function StatusPage({ icon, eyebrow, title, description, children }: StatusPageProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-page items-center px-4 sm:px-6 lg:px-8">
          <BrandLogo />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Empty className="max-w-lg">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="size-14 rounded-full bg-primary/10 text-primary [&_svg:not([class*='size-'])]:size-7"
            >
              {icon}
            </EmptyMedia>
            <p className="text-label text-muted-foreground">{eyebrow}</p>
            <EmptyTitle className="text-h2">
              <h1>{title}</h1>
            </EmptyTitle>
            <EmptyDescription className="text-body">{description}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center gap-3">{children}</EmptyContent>
        </Empty>
      </main>
    </div>
  );
}
