import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type FilterChipProps = ComponentProps<typeof Button> & {
  active?: boolean;
  /** Show the dropdown chevron (chips that open a popover). */
  withChevron?: boolean;
};

/** Pill button in the filter bar. Pink-tinted when its filter is set. */
export function FilterChip({ active = false, withChevron = false, children, ...props }: FilterChipProps) {
  return (
    <Button variant="chip" size="pill" data-active={active} aria-pressed={withChevron ? undefined : active} {...props}>
      {children}
      {withChevron && <ChevronDown className="opacity-60" />}
    </Button>
  );
}
