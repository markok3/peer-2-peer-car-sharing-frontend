import type { Metadata } from "next";
import { MyCarsContent } from "./_components/MyCarsContent";

export const metadata: Metadata = {
  title: "My cars",
};

export default function HostVehiclesPage() {
  return <MyCarsContent />;
}
