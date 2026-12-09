"use client";

import Link from "next/link";
import {
  Ban,
  CarFront,
  Cigarette,
  CircleCheck,
  DoorOpen,
  Fuel,
  Gauge,
  IdCard,
  MapPin,
  PawPrint,
  RotateCw,
  Settings2,
  UserRound,
  UsersRound,
  type LucideIcon,
  Plane,
  Truck,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { ApproximateAreaMap } from "@/components/location/ApproximateAreaMap";
import { mapConfig } from "@/config/map";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { useCarDetails } from "../hooks/useCarDetails";
import type { CarBookingTerms } from "../models/CarBookingTerms";
import type { CarDetails as CarDetailsModel, CarRuleKind, CarSpecKind } from "../models/CarDetails";
import { airportHandoverLabels } from "../models/Delivery";
import { deliveryFeeText, feeLabel, freeDeliveryText } from "../models/deliveryText";
import type { PublicHost } from "../models/PublicListing";
import { CarDetailsSkeleton } from "./CarDetailsSkeleton";
import { CarGallery } from "./CarGallery";

type CarDetailsProps = {
  carId: string;
  /**
   * The parts other features own, filled in by the page (listing never imports them): the booking box for the car's
   * booking terms, the save button on the photos, the reviews and the car's known damage.
   */
  bookingBox?: (terms: CarBookingTerms) => React.ReactNode;
  photoAction?: (carName: string) => React.ReactNode;
  reviews?: React.ReactNode;
  knownDamage?: React.ReactNode;
};

const specIcons: Record<CarSpecKind, LucideIcon> = {
  seats: UsersRound,
  doors: DoorOpen,
  fuel: Fuel,
  transmission: Settings2,
  body: CarFront,
};

/**
 * The car page (`/cars/[carId]`), laid out like Turo's vehicle page: photos, then the car, its specs, description,
 * features and rules on the left, and the booking box beside them (sticky) on large screens. Shows only what the
 * listing API provides: no reviews, trips or host profile until the backend has them.
 */
export function CarDetails({ carId, bookingBox, photoAction, reviews, knownDamage }: CarDetailsProps) {
  const { loading, notFound, failed, error, car, retry } = useCarDetails(carId);

  if (loading) return <CarDetailsSkeleton />;

  if (notFound || !car) {
    if (failed) {
      return (
        <Alert variant="error">
          <AlertTitle>We couldn&apos;t load this car</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{error?.message ?? "Something went wrong."}</span>
            <Button variant="outline" size="sm" onClick={retry}>
              <RotateCw /> Try again
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CarFront />
          </EmptyMedia>
          <EmptyTitle>This car isn&apos;t available</EmptyTitle>
          <EmptyDescription>The host may have paused or removed it. There are more cars to choose from.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/search">Search cars</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <article className="flex flex-col gap-6">
      <CarBreadcrumb car={car} />
      <CarGallery photos={car.photos} name={car.name} action={photoAction?.(car.name)} />

      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <header className="flex flex-col gap-4 lg:col-start-1">
          <div className="flex flex-col gap-1">
            <h1 className="text-h1">{car.title}</h1>
            <p className="text-body text-muted-foreground">
              {[car.year, car.bodyType, car.city].filter(Boolean).join(" · ")}
            </p>
          </div>
          {car.specs.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Specifications">
              {car.specs.map(({ kind, label }) => {
                const Icon = specIcons[kind];
                return (
                  <li key={kind}>
                    <Badge variant="outline" className="h-9 gap-2 px-3 text-body-sm [&>svg]:size-4">
                      <Icon /> {label}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </header>

        {car.booking && bookingBox && (
          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1" aria-label="Book this car">
            <div className="lg:sticky lg:top-24">
              {bookingBox(car.booking)}
            </div>
          </aside>
        )}

        <div className="flex flex-col gap-8 lg:col-start-1">
          {car.host && <CarHost host={car.host} />}
          {car.description && (
            <CarSection title="Description">
              <p className="text-body whitespace-pre-line text-muted-foreground">{car.description}</p>
            </CarSection>
          )}
          {car.featureGroups.length > 0 && (
            <CarSection title="Vehicle features">
              <div className="grid gap-6 sm:grid-cols-2">
                {car.featureGroups.map((group) => (
                  <div key={group.title} className="flex flex-col gap-2">
                    <h3 className="text-label font-semibold">{group.title}</h3>
                    <ul className="flex flex-col gap-1.5 text-body-sm">
                      {group.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <CircleCheck className="size-4 text-success" /> {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CarSection>
          )}
          {reviews}
          {car.rules.length > 0 && <CarRules rules={car.rules} />}
          {car.area && <CarArea area={car.area} city={car.city} />}
          {(car.delivery.address || car.delivery.airports.length > 0) && <CarDelivery delivery={car.delivery} />}
          {knownDamage}
        </div>
      </div>
    </article>
  );
}

function CarBreadcrumb({ car }: { car: CarDetailsModel }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {car.city && (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/search?location=${encodeURIComponent(car.city)}`}>Cars in {car.city}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        <BreadcrumbItem>
          <BreadcrumbPage>{car.name}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/** Turo's "Hosted by": the host's photo (or initials) and first name. */
function CarHost({ host }: { host: PublicHost }) {
  return (
    <CarSection title="Hosted by">
      <Item className="px-0 py-0">
        <ItemMedia>
          <PersonAvatar name={host.firstName} photoUrl={host.photoUrl} className="size-16" fallbackClassName="text-h4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="text-body font-semibold">{host.firstName}</ItemTitle>
          <ItemDescription>Your host for this car. You can message them once you book.</ItemDescription>
        </ItemContent>
      </Item>
    </CarSection>
  );
}

function CarSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <Separator />
      <h2 className="text-h4">{title}</h2>
      {children}
    </section>
  );
}

const ruleIcons: Record<CarRuleKind, { allowed: LucideIcon; notAllowed: LucideIcon }> = {
  age: { allowed: UserRound, notAllowed: UserRound },
  license: { allowed: IdCard, notAllowed: IdCard },
  smoking: { allowed: Cigarette, notAllowed: Ban },
  pets: { allowed: PawPrint, notAllowed: Ban },
  mileage: { allowed: Gauge, notAllowed: Gauge },
};

/**
 * Where the car is picked up, as Airbnb shows a home before booking: an area on the map, never the exact spot. The
 * address, pin and the host's instructions come with a confirmed trip.
 */
function CarArea({ area, city }: { area: NonNullable<CarDetailsModel["area"]>; city: string }) {
  return (
    <CarSection title="Where you'll pick it up">
      {mapConfig.apiKey && (
        <ApproximateAreaMap
          center={area}
          radiusMeters={area.radiusMeters}
          label={city ? `Approximate pick-up area in ${city}` : "Approximate pick-up area"}
        />
      )}
      <p className="flex gap-2 text-body-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0" />
        <span>
          {city ? `In ${city}, within the circle. ` : "Within the circle. "}
          You get the exact address, the pin and the host&apos;s directions once your trip is confirmed. Pick-up and
          return are at the same spot.
        </span>
      </p>
    </CarSection>
  );
}

/** Delivery v1: the host brings the car to an address within a radius, or hands it over at airports. */
function CarDelivery({ delivery }: { delivery: CarDetailsModel["delivery"] }) {
  const address = delivery.address;
  return (
    <CarSection title="Delivery">
      <ul className="flex flex-col gap-4">
        {address && (
          <li className="flex gap-3">
            <Truck className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-label font-semibold">To your address, up to {address.radiusKm} km away</p>
              <p className="text-body-sm text-muted-foreground">
                {deliveryFeeText(address)}
                {freeDeliveryText(address) && ` · ${freeDeliveryText(address)}`}. The host brings the car and picks it
                up there; choose the address at checkout.
              </p>
            </div>
          </li>
        )}
        {delivery.airports.map((airport) => (
          <li key={airport.airport} className="flex gap-3">
            <Plane className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-label font-semibold">{airport.name}</p>
              <p className="text-body-sm text-muted-foreground">
                {airport.fee.amount === 0 ? "Free" : feeLabel(airport.fee)} · {airportHandoverLabels[airport.handover]}.
                Pick-up and return at the airport.
              </p>
            </div>
          </li>
        ))}
      </ul>
    </CarSection>
  );
}

/** Turo's "Rules of the road": the host's terms for drivers, distance, smoking and pets. */
function CarRules({ rules }: { rules: CarDetailsModel["rules"] }) {
  return (
    <CarSection title="Rules of the road">
      <ul className="grid gap-4 sm:grid-cols-2">
        {rules.map((rule) => {
          const Icon = rule.allowed ? ruleIcons[rule.kind].allowed : ruleIcons[rule.kind].notAllowed;
          return (
            <li key={rule.kind} className="flex gap-3">
              <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-label font-semibold">{rule.title}</p>
                <p className="text-body-sm text-muted-foreground">{rule.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </CarSection>
  );
}
