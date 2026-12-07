import type { Metadata } from "next";
import { HostReviewsView } from "@/features/reviews";

export const metadata: Metadata = {
  title: "Reviews",
};

/** What renters say about the host's cars, with the host's rating and replies. */
export default function HostReviewsPage() {
  return <HostReviewsView />;
}
