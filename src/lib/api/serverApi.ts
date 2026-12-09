import "server-only";
import { headers } from "next/headers";
import { auth } from "@/auth";
import type { ApiError } from "@/models/ApiError";
import type { ApiResult } from "./apiResult";
import { httpClient } from "./httpClient";

type ServerRequest = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

/**
 * Calls the API as the logged-in renter or host, from server code (server actions). The access token stays on the
 * server: it is read from the session cookie here and never reaches the browser.
 */
export async function callApi<T>(path: string, request: ServerRequest = {}): Promise<ApiResult<T>> {
  const session = await auth();
  if (!session?.accessToken || session.error) {
    return { ok: false, error: { status: 401, error: "Unauthorized", message: "Please log in again." } };
  }
  try {
    const data = await httpClient<T>(path, {
      ...request,
      accessToken: session.accessToken,
      forwardedFor: await visitorAddresses(),
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: error as ApiError };
  }
}

/** Calls a public endpoint (search, browse) from server code, without a token: visitors need no login. */
export async function callPublicApi<T>(path: string): Promise<ApiResult<T>> {
  try {
    return { ok: true, data: await httpClient<T>(path, { forwardedFor: await visitorAddresses() }) };
  } catch (error) {
    return { ok: false, error: error as ApiError };
  }
}

/**
 * The visitor's X-Forwarded-For (from the Ingress), for the gateway's rate limits. Undefined outside a request (a
 * build) or without a proxy in front (npm run dev): then the gateway counts this server's address.
 */
async function visitorAddresses(): Promise<string | undefined> {
  try {
    return (await headers()).get("x-forwarded-for") ?? undefined;
  } catch {
    return undefined;
  }
}
