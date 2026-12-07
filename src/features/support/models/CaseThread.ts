import type { CaseMessagePage } from "./CaseMessage";
import type { SupportCase } from "./SupportCase";

/** A case with the latest page of its thread: what the case page loads (and polls) in one call. */
export type CaseThread = { supportCase: SupportCase; page: CaseMessagePage };
