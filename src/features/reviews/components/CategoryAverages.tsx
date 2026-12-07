import { Progress } from "@/components/ui/progress";
import type { CategoryAverage } from "../models/CategoryAverage";
import { categoryLabel } from "../models/reviewCategories";

/** Each category's average as a bar out of 5 (Airbnb's rating breakdown). */
export function CategoryAverages({ categories }: { categories: CategoryAverage[] }) {
  if (categories.length === 0) return null;
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {categories.map((category) => (
        <div key={category.category} className="flex items-center gap-3 text-body-sm">
          <dt className="w-32 shrink-0">{categoryLabel(category.category)}</dt>
          <Progress value={(category.average / 5) * 100} className="h-1.5" aria-hidden />
          <dd className="w-8 shrink-0 text-right tabular-nums">{category.average.toFixed(1)}</dd>
        </div>
      ))}
    </dl>
  );
}
