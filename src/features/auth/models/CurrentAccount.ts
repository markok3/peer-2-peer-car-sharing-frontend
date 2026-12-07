import type { AccountKind } from "./AccountKind";

/** The logged-in person as the UI needs it (no tokens). */
export type CurrentAccount = {
  kind: AccountKind;
  name: string;
  email: string;
  /** Profile photo thumbnail (hosts), null when there is none. */
  photoUrl: string | null;
};
