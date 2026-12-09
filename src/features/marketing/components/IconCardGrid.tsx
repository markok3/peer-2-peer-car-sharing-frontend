import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { IconItem } from "../models/IconItem";

type IconCardGridProps = {
  items: IconItem[];
  /** Columns from `lg`; two from `sm`, one below. */
  columns?: 2 | 3 | 4;
};

const lgColumns = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as const;

/** Grid of cards, each with an icon, a title, a sentence and an optional link: features, values, tools. */
export function IconCardGrid({ items, columns = 3 }: IconCardGridProps) {
  return (
    <ul className={cn("grid gap-6 sm:grid-cols-2", lgColumns[columns])}>
      {items.map(({ icon: Icon, title, description, link }) => (
        <li key={title} className="flex">
          <Card className="w-full">
            <CardHeader className="gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
                <Icon className="size-5" aria-hidden />
              </div>
              <CardTitle className="text-h4">{title}</CardTitle>
              <CardDescription className="text-body">{description}</CardDescription>
            </CardHeader>
            {link && (
              <CardFooter className="mt-auto">
                <Button asChild variant="link" className="px-0 has-[>svg]:px-0">
                  <Link href={link.href} prefetch={false}>
                    {link.label} <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </CardFooter>
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}
