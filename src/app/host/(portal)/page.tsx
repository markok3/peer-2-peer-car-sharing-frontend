import type { Metadata } from "next";
import { HostDashboard } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "Host dashboard",
};

/** Host portal home: what needs doing now (requests, messages, this week's pick-ups and returns, money, cars). */
export default function HostDashboardPage() {
  return <HostDashboard />;
}
