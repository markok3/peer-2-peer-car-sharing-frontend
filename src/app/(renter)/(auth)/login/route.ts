import type { NextRequest } from "next/server";
import { startLogin } from "@/features/auth";

/** Renter login (or host with ?as=host). Starts the Keycloak login (see startLogin). */
export async function GET(request: NextRequest) {
  await startLogin(request, "renter", false);
}
