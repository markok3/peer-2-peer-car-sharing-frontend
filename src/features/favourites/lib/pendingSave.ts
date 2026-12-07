// The car a visitor wanted to save when they were asked to log in. Kept in sessionStorage for the trip to Keycloak and
// back (same tab), then saved once the renter's favourites have loaded.

const KEY = "favourites.pendingSave";

export function rememberPendingSave(listingId: string) {
  try {
    window.sessionStorage.setItem(KEY, listingId);
  } catch {
    // Storage unavailable (private mode): the renter taps the heart again after logging in.
  }
}

/** The remembered car, removed from storage. */
export function takePendingSave(): string | null {
  try {
    const listingId = window.sessionStorage.getItem(KEY);
    window.sessionStorage.removeItem(KEY);
    return listingId;
  } catch {
    return null;
  }
}
