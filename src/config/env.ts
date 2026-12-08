/** Environment values used in the browser (NEXT_PUBLIC_*). Server-only values live in `serverEnv.ts`. */
export const env = {
  /** Base URL of the Spring Boot API, e.g. http://localhost:8080/api */
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api",
  /**
   * The API's WebSocket (STOMP) for real-time messaging, e.g. ws://localhost:8080/ws. Defaults to the API's origin with
   * ws:// or wss:// and the path /ws.
   */
  realtimeUrl:
    process.env.NEXT_PUBLIC_REALTIME_URL ??
    (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api").replace(/^http/, "ws").replace(/\/api\/?$/, "/ws"),
  /**
   * Google Maps JavaScript API key for the search map (browser key, restricted by HTTP referrer). Without it the
   * map shows a note and search still works around the searched place.
   */
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
  /** Google Maps Map ID (needed for the price pins, which are Advanced Markers). DEMO_MAP_ID works for development. */
  googleMapsMapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID ?? "DEMO_MAP_ID",
  /**
   * Testing only: trips can start today, whatever notice the host asks for. Mirrors the backend's SAME_DAY_BOOKING
   * (both on unless set to "false"); set both to false in production.
   */
  sameDayBooking: process.env.NEXT_PUBLIC_SAME_DAY_BOOKING !== "false",
  /**
   * Testing only: the car may come back on its pick-up day, so one trip can be booked, started, checked out and ended
   * today (and an early return can be asked for the pick-up day). Mirrors the backend's SAME_DAY_RETURN (both on unless
   * set to "false"); set both to false in production.
   */
  sameDayReturn: process.env.NEXT_PUBLIC_SAME_DAY_RETURN !== "false",
  /**
   * Stripe's publishable key (pk_test_... in development). Public by design; the secret key lives only in the
   * backend. Without it the fake card fields are used.
   */
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
  /** Roadside help's phone number, shown on the support pages next to 112; hidden when empty. */
  roadsidePhone: process.env.NEXT_PUBLIC_ROADSIDE_PHONE ?? "",
} as const;
