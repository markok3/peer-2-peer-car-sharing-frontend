import type { NextRequest } from "next/server";
import { startLogin } from "@/features/auth";

/** Renter sign-up (or host with ?as=host). Starts the Keycloak login (see startLogin). */
export async function GET(request: NextRequest) {
  await startLogin(request, "renter", true);
}
