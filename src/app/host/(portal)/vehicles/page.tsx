import type { Metadata } from "next";
import { MyListings } from "@/features/listing";

export const metadata: Metadata = {
  title: "My cars",
};

export default function HostVehiclesPage() {
  return <MyListings />;
}
