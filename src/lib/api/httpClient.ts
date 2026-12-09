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
/** Shown when the API can't be reached or a proxy answers 5xx without a message of its own. */
const UNAVAILABLE_MESSAGE = "This part of the service is not available right now. Please try again in a moment.";
const UNREACHABLE_MESSAGE = "We couldn't reach our servers. Please try again in a moment.";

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
    console.error("API request failed", path, cause);
    throw { status: 0, error: "Network error", message: UNREACHABLE_MESSAGE } satisfies ApiError;
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as Partial<ApiError> | null;
    throw {
      status: response.status,
      error: body?.error ?? response.statusText,
      // A gateway or proxy answer without our JSON body ("no available server"): say it in words, not "Service Unavailable".
      message: body?.message ?? (response.status >= 500 ? UNAVAILABLE_MESSAGE : response.statusText),
      fieldErrors: body?.fieldErrors,
      path: body?.path,
      timestamp: body?.timestamp,
    } satisfies ApiError;
  }
  // Some answers have no body (204 No Content, 202 Accepted when a code is texted): parse only what is there.
  const text = await response.text();
  return (text.length === 0 ? undefined : JSON.parse(text)) as T;
}
