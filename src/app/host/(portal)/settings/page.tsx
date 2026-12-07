import { redirect } from "next/navigation";

/** /host/settings opens the first settings tab. */
export default function HostSettingsPage() {
  redirect("/host/settings/profile");
}
