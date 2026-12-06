import type { NextRequest } from "next/server";
import { startLogin } from "@/features/auth";

/** Host sign-up. Starts the Keycloak login (see startLogin). */
export async function GET(request: NextRequest) {
  await startLogin(request, "host", true);
}
