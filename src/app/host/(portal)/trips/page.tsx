import type { Metadata } from "next";
import { HostTrips } from "@/features/booking";

export const metadata: Metadata = {
  title: "Trips",
};

/** The host's trips: requests to answer, upcoming, in progress and history. */
export default function HostTripsPage() {
  return <HostTrips />;
}
