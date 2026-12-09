import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type Step = {
  title: string;
  description: string;
};

type NumberedStepsProps = {
  steps: Step[];
  className?: string;
};

/** "1, 2, 3" cards in a row: how booking or hosting works. */
export function NumberedSteps({ steps, className }: NumberedStepsProps) {
  return (
    <ol className={cn("grid gap-6 md:grid-cols-3", className)}>
      {steps.map((step, index) => (
        <li key={step.title} className="flex">
          <Card className="w-full">
            <CardHeader className="gap-3">
              <Badge variant="primary-soft" className="w-fit">
                Step {index + 1}
              </Badge>
              <CardTitle className="text-h4">{step.title}</CardTitle>
              <CardDescription className="text-body">{step.description}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ol>
  );
}
