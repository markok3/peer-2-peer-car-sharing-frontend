import { CircleCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ChecklistCardProps = {
  title: string;
  description?: string;
  items: string[];
};

/** A card with a ticked list: what you need to book, what a host needs to list. */
export function ChecklistCard({ title, description, items }: ChecklistCardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-h4">{title}</CardTitle>
        {description && <CardDescription className="text-body">{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-body">
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
