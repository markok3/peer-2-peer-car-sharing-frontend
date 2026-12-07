import type { Metadata } from "next";
import { HostPerformance } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "Performance",
};

/** How the host's car sharing goes over time: earnings, utilization, reliability, trips and each car. */
export default function HostPerformancePage() {
  return <HostPerformance />;
}
