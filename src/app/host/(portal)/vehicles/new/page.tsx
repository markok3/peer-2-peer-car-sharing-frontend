import type { Metadata } from "next";
import { StartListing } from "@/features/listing";

export const metadata: Metadata = {
  title: "List your car",
};

export default function NewVehiclePage() {
  return <StartListing />;
}
