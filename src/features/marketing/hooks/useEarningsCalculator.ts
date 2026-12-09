"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { estimateEarnings, type EarningsEstimate } from "../models/EarningsEstimate";
import { earningsCalculatorSchema, type EarningsCalculatorInput } from "../schemas/earningsCalculatorSchema";

const defaults: EarningsCalculatorInput = { dailyPrice: "35", bookedDays: 10 };

/**
 * The earnings calculator's form. It validates as the host types, and the estimate follows the last valid values,
 * so a half-typed price does not flash a zero.
 */
export function useEarningsCalculator() {
  const form = useForm<EarningsCalculatorInput>({
    resolver: zodResolver(earningsCalculatorSchema),
    defaultValues: defaults,
    mode: "onChange",
  });
  const values = useWatch({ control: form.control });
  const parsed = earningsCalculatorSchema.safeParse(values);
  const estimate: EarningsEstimate | null = parsed.success
    ? estimateEarnings(Number(parsed.data.dailyPrice), parsed.data.bookedDays)
    : null;

  return {
    form,
    estimate,
    bookedDays: values.bookedDays ?? defaults.bookedDays,
    onSubmit: form.handleSubmit(() => undefined),
  };
}
