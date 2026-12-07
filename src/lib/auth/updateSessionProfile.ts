import "server-only";
import { unstable_update } from "@/auth";

/**
 * Writes a changed name or email into the session cookie (Auth.js `unstable_update`, handled by the `jwt` callback's
 * "update" trigger), so the header shows it at once instead of after the next login. Server actions only.
 */
export async function updateSessionProfile(profile: { name?: string; email?: string }) {
  await unstable_update({ user: profile });
}
