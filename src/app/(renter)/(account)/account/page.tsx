import { redirect } from "next/navigation";

/** /account opens the first settings tab. */
export default function AccountPage() {
  redirect("/account/profile");
}
