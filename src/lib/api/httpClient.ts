import { env } from "@/config/env";
import type { ApiError } from "@/models/ApiError";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Keycloak access token of the logged-in renter or host. Omit for public endpoints (search). */
  accessToken?: string;
  signal?: AbortSignal;
  /**
   * Server code only: the browser's X-Forwarded-For as the Ingress gave it, passed on so the gateway's rate limits count
   * the visitor, not this server (every visitor would share one bucket otherwise).
   */
  forwardedFor?: string;
};

/**
 * Calls the Spring Boot API. Resolves with the parsed JSON body (undefined when there is none); rejects with an
 * {@link ApiError}.
 * The access token goes in the Authorization header; the API derives the account (and whether it is a renter or a
 * host) from it, so no account id is ever sent by the client.
 */
export async function httpClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }
  if (options.forwardedFor) {
    headers["X-Forwarded-For"] = options.forwardedFor;
  }

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
      cache: "no-store",
    });
  } catch (cause) {
    throw { status: 0, error: "Network error", message: String(cause) } satisfies ApiError;
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as Partial<ApiError> | null;
    throw {
      status: response.status,
      error: body?.error ?? response.statusText,
      message: body?.message ?? response.statusText,
      fieldErrors: body?.fieldErrors,
      path: body?.path,
      timestamp: body?.timestamp,
    } satisfies ApiError;
  }
  // Some answers have no body (204 No Content, 202 Accepted when a code is texted): parse only what is there.
  const text = await response.text();
  return (text.length === 0 ? undefined : JSON.parse(text)) as T;
}
