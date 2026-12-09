import { formatMoney } from "@/lib/format";
import { featureGroups } from "../data/featureGroups";
import type { CarDetails, CarDetailsPhoto } from "./CarDetails";
import {
  advanceNoticeLabels,
  bodyTypeLabels,
  featureLabels,
  fuelTypeLabels,
  transmissionLabels,
  type AdvanceNotice,
} from "./ListingEnums";
import type { PublicListing } from "./PublicListing";

const advanceNoticeHours: Record<AdvanceNotice, number> = {
  ONE_HOUR: 1,
  THREE_HOURS: 3,
  SIX_HOURS: 6,
  TWELVE_HOURS: 12,
  ONE_DAY: 24,
  TWO_DAYS: 48,
};

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** The processed Media photos: medium on the page, large in the viewer. */
function photos(listing: PublicListing): CarDetailsPhoto[] {
  return listing.photos.flatMap((photo) => {
    const src = photo.mediumUrl ?? photo.largeUrl ?? photo.smallUrl;
    return src ? [{ src, large: photo.largeUrl ?? src }] : [];
  });
}

/** A public listing as the car page shows it (Turo's vehicle page, limited to what the listing API provides). */
export function toCarDetails(listing: PublicListing): CarDetails {
  const { car, specs, rentalTerms: terms, availability, dailyPrice, location } = listing;
  const title = car ? `${car.make} ${car.model}` : "Car";
  const features = new Set(listing.features);
  const city = location?.city ?? "";

  return {
    id: listing.id,
    title,
    name: car ? `${title} ${car.year}` : title,
    year: car?.year ?? 0,
    bodyType: specs ? bodyTypeLabels[specs.bodyType] : null,
    city,
    area: location
      ? { latitude: location.latitude, longitude: location.longitude, radiusMeters: location.radiusMeters ?? 600 }
      : null,
    photos: photos(listing),
    specs: [
      ...(specs
        ? [
            { kind: "seats" as const, label: plural(specs.seats, "seat") },
            { kind: "doors" as const, label: plural(specs.doors, "door") },
            { kind: "fuel" as const, label: fuelTypeLabels[specs.fuelType] },
          ]
        : []),
      ...(car ? [{ kind: "transmission" as const, label: transmissionLabels[car.transmission] }] : []),
      ...(specs ? [{ kind: "body" as const, label: bodyTypeLabels[specs.bodyType] }] : []),
    ],
    description: listing.description?.trim() || null,
    host: listing.host ?? null,
    featureGroups: featureGroups
      .map(({ title: group, features: codes }) => ({
        title: group,
        features: codes.filter((code) => features.has(code)).map((code) => featureLabels[code]),
      }))
      .filter((group) => group.features.length > 0),
    rules: terms
      ? [
          {
            kind: "age" as const,
            allowed: true,
            title: `Drivers must be ${terms.minAge} or older`,
            description: "Every driver on the trip must meet the age limit.",
          },
          ...(terms.minLicenseYears > 0
            ? [
                {
                  kind: "license" as const,
                  allowed: true,
                  title: `Driving licence held for ${plural(terms.minLicenseYears, "year")} or more`,
                  description: "The host asks for drivers with some experience on the road.",
                },
              ]
            : []),
          {
            kind: "mileage" as const,
            allowed: true,
            title:
              terms.dailyMileageLimit === null
                ? "Unlimited kilometres"
                : `${terms.dailyMileageLimit.toLocaleString("en-GB")} km a day included`,
            description:
              terms.dailyMileageLimit === null
                ? "Drive as far as you like: no charge per kilometre."
                : terms.extraKmFee
                  ? `Each extra km costs ${formatMoney(terms.extraKmFee.amount, terms.extraKmFee.currency)}, charged to your card after the trip from the odometer readings.`
                  : "Extra kilometres are charged after the trip from the odometer readings.",
          },
          {
            kind: "smoking" as const,
            allowed: terms.smokingAllowed,
            title: terms.smokingAllowed ? "Smoking allowed" : "No smoking",
            description: terms.smokingAllowed
              ? "The host allows smoking in the car."
              : "Smoking is not allowed anywhere in the car.",
          },
          {
            kind: "pets" as const,
            allowed: terms.petsAllowed,
            title: terms.petsAllowed ? "Pets allowed" : "No pets",
            description: terms.petsAllowed ? "Pets are welcome on the trip." : "Pets are not allowed in the car.",
          },
        ]
      : [],
    delivery: listing.delivery ?? { address: null, airports: [] },
    booking:
      dailyPrice && availability
        ? {
            listingId: listing.id,
            carName: car ? `${title} ${car.year}` : title,
            thumbnailUrl: listing.photos.find((photo) => photo.processed)?.smallUrl ?? null,
            bookingMode: availability.bookingMode,
            dailyPrice,
            minTripDays: availability.minTripDays,
            maxTripDays: availability.maxTripDays,
            advanceNoticeHours: advanceNoticeHours[availability.advanceNotice],
            advanceNoticeLabel: advanceNoticeLabels[availability.advanceNotice],
            city,
            dailyMileageLimit: terms?.dailyMileageLimit ?? null,
            extraKmFee: terms?.dailyMileageLimit ? (terms.extraKmFee ?? null) : null,
            securityDeposit: listing.securityDeposit ?? null,
            delivery: {
              near: location ? { latitude: location.latitude, longitude: location.longitude } : null,
              address: listing.delivery?.address ?? null,
              airports: (listing.delivery?.airports ?? []).map((airport) => ({
                code: airport.airport,
                name: airport.name,
                fee: airport.fee,
                handover: airport.handover,
              })),
            },
          }
        : null,
  };
}
