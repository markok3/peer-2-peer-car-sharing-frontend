import "server-only";
import { connection } from "next/server";
import { auth } from "@/auth";
import type { CurrentAccount } from "../models/CurrentAccount";

/**
 * The logged-in renter or host, for server components. Reads the session cookie, so a component that calls it must
 * sit inside a <Suspense> boundary (Cache Components). Returns null when nobody is logged in or the session expired.
 */
export async function getCurrentAccount(): Promise<CurrentAccount | null> {
  // Session reads are per request. Auth.js touches crypto before it reads the cookie, so mark the request dynamic
  // first; otherwise Cache Components treats the random value as part of the prerender.
  await connection();
  const session = await auth();
  if (!session?.user || session.error) {
    return null;
  }
  return {
    kind: session.accountKind,
    name: session.user.name ?? session.user.email ?? "",
    email: session.user.email ?? "",
    photoUrl: session.user.image ?? null,
  };
}
