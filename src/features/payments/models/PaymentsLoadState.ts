/** Whether a part of Payments could be loaded. "unavailable": the backend does not have this Payments API. */
export type PaymentsLoadState = "idle" | "loading" | "ready" | "unavailable" | "error";
