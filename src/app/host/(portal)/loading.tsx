import { PageSpinner } from "@/components/ui/spinner";

/** Shown in the portal's content area while a host page loads; the sidebar stays. */
export default function HostPortalLoading() {
  return <PageSpinner label="Loading" className="flex-1 py-24" />;
}
