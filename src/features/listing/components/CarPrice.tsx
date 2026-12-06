import { formatPrice } from "@/lib/format";
import type { CarSummary } from "../models/CarSummary";

type CarPriceProps = {
  car: CarSummary;
  unit: "day" | "month";
  /** Trip length used for the total under the daily price. */
  tripDays?: number;
};

const DAYS_PER_MONTH = 30;
const MONTHLY_DISCOUNT = 0.75;

/** Price block: discount strike-through, price per day (or month) and the trip total. */
export function CarPrice({ car, unit, tripDays = 3 }: CarPriceProps) {
  if (unit === "month") {
    const monthly = Math.round(car.pricePerDay * DAYS_PER_MONTH * MONTHLY_DISCOUNT);
    return (
      <div className="text-right">
        <p className="text-price tabular-nums">
          {formatPrice(monthly, car.currency)}
          <span className="text-body-sm font-normal text-muted-foreground"> / month</span>
        </p>
      </div>
    );
  }

  return (
    <div className="text-right">
      <p className="text-price tabular-nums">
        {car.originalPricePerDay && (
          <span className="mr-1.5 text-body-sm font-normal text-muted-foreground line-through">
            {formatPrice(car.originalPricePerDay, car.currency)}
          </span>
        )}
        {formatPrice(car.pricePerDay, car.currency)}
        <span className="text-body-sm font-normal text-muted-foreground"> / day</span>
      </p>
      <p className="text-caption text-muted-foreground tabular-nums">
        {formatPrice(car.pricePerDay * tripDays, car.currency)} total for {tripDays} days
      </p>
    </div>
  );
}
