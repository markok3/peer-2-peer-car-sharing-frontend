import Link from "next/link";
import { MapPin, Plane, Trophy, Truck, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatFee } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CarSummary } from "../models/CarSummary";
import { carSummaryName } from "../models/carSummaryName";
import { CarPhoto } from "./CarPhoto";
import { CarPhotoCarousel } from "./CarPhotoCarousel";
import { CarPrice } from "./CarPrice";
import { CarRating } from "./CarRating";

type CarCardProps = {
  car: CarSummary;
  /** Element id, e.g. so a map pin can scroll its card into view. */
  id?: string;
  /** "result": photo carousel and full details (search page). "compact": one photo (home rows). */
  variant?: "result" | "compact";
  priceUnit?: "day" | "month";
  /** Outlined when its map pin is hovered. */
  highlighted?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  /** Shown over the top-right corner of the photo (the page puts the save button there). */
  action?: React.ReactNode;
  className?: string;
};

const deliveryFeeLabel = (fee: number, currency: string) => (fee > 0 ? formatFee(fee, currency) : "free");

const photoSizes = "(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw";

/** A car in a grid or row: photo, name and year, rating and trips, location, price. */
export function CarCard({
  car,
  id,
  variant = "result",
  priceUnit = "day",
  highlighted = false,
  onHoverChange,
  action,
  className,
}: CarCardProps) {
  const name = carSummaryName(car);
  const discount = car.originalPricePerDay
    ? Math.round((1 - car.pricePerDay / car.originalPricePerDay) * 100)
    : 0;

  return (
    <article
      id={id}
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow duration-150 ease-standard hover:shadow-md",
        highlighted && "shadow-md ring-2 ring-primary",
        className,
      )}
      onMouseEnter={onHoverChange ? () => onHoverChange(true) : undefined}
      onMouseLeave={onHoverChange ? () => onHoverChange(false) : undefined}
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-muted">
        {variant === "result" && car.photos.length > 1 ? (
          <CarPhotoCarousel photos={car.photos} alt={name} sizes={photoSizes} />
        ) : (
          <CarPhoto
            src={car.photos[0]}
            alt={name}
            sizes={photoSizes}
            className="transition-transform duration-300 ease-standard group-hover/card:scale-105"
          />
        )}
        <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            {discount > 0 && <Badge variant="overlay">Save {discount}%</Badge>}
            {car.addressDelivery && (
              <Badge variant="overlay">
                <Truck className="text-primary" /> Delivers to you
              </Badge>
            )}
            {car.airportDelivery && (
              <Badge variant="overlay">
                <Plane className="text-primary" /> At {car.airportDelivery.code}
              </Badge>
            )}
            {car.allStarHost && variant === "compact" && (
              <Badge variant="overlay">
                <Trophy className="text-primary" /> All-Star host
              </Badge>
            )}
          </div>
          {action && <div className="pointer-events-auto">{action}</div>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-label font-semibold">
          {/* Stretched link: the whole card opens the car page; the heart and photo arrows stay clickable above it. */}
          <Link href={`/cars/${car.id}`} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-none">
            {name}
          </Link>
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <CarRating rating={car.rating} trips={car.trips} />
          {car.allStarHost && variant === "result" && (
            <Badge variant="primary-soft">
              <Trophy /> All-Star host
            </Badge>
          )}
        </div>
        {variant === "result" && (
          <div className="flex flex-col gap-1 text-body-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" /> {car.city} · {car.distanceKm.toFixed(1)} km away
            </span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {car.addressDelivery && (
                <span className="flex items-center gap-1.5 text-foreground">
                  <Truck className="size-4 text-primary" /> Delivery here ·{" "}
                  {deliveryFeeLabel(car.addressDelivery.fee, car.addressDelivery.currency)}
                  {car.addressDelivery.freeFromDays && car.addressDelivery.fee > 0 && (
                    <span className="text-muted-foreground">
                      (free from {car.addressDelivery.freeFromDays} days)
                    </span>
                  )}
                </span>
              )}
              {car.airportDelivery && (
                <span className="flex items-center gap-1.5 text-foreground">
                  <Plane className="size-4 text-primary" /> {car.airportDelivery.name} ·{" "}
                  {deliveryFeeLabel(car.airportDelivery.fee, car.airportDelivery.currency)}
                </span>
              )}
              {car.deliveryAvailable && !car.airportDelivery && !car.addressDelivery && (
                <span className="flex items-center gap-1.5">
                  <Truck className="size-4" /> Delivery available
                </span>
              )}
              {car.instantBook && (
                <span className="flex items-center gap-1.5">
                  <Zap className="size-4 fill-highlight text-highlight" /> Book instantly
                </span>
              )}
            </span>
          </div>
        )}
        {variant === "compact" && <p className="text-body-sm text-muted-foreground">{car.city}</p>}
        <div className="mt-auto flex justify-end pt-1">
          <CarPrice car={car} unit={priceUnit} />
        </div>
      </div>
    </article>
  );
}
