import type { NextRequest } from "next/server";
import { startAccountAction } from "@/features/auth";

/** Changing the name, password or second step at Keycloak (see startAccountAction). */
export async function GET(request: NextRequest, { params }: RouteContext<"/account-actions/[action]">) {
  const { action } = await params;
  await startAccountAction(request, action);
}
