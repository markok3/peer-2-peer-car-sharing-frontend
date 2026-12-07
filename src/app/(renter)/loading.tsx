import { PageSpinner } from "@/components/ui/spinner";

/** Full-page loading screen of the renter site while a page loads (pages with a static shell show it at once). */
export default function RenterLoading() {
  return <PageSpinner label="Loading" className="min-h-dvh" />;
}
