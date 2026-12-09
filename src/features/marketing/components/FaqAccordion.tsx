import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import type { Faq } from "../models/Faq";

type FaqAccordionProps = {
  faqs: Faq[];
  className?: string;
};

/** Questions that open one at a time. */
export function FaqAccordion({ faqs, className }: FaqAccordionProps) {
  return (
    <Accordion type="single" collapsible className={cn("rounded-lg border bg-card px-6", className)}>
      {faqs.map((faq) => (
        <AccordionItem key={faq.question} value={faq.question}>
          <AccordionTrigger className="text-body font-medium">{faq.question}</AccordionTrigger>
          <AccordionContent className="max-w-3xl text-body text-muted-foreground">{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
