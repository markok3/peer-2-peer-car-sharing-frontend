"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ApiResult } from "@/lib/api/apiResult";
import type { CaseMessage, CaseMessagePage } from "../models/CaseMessage";
import type { CaseThread } from "../models/CaseThread";
import type { SupportCase } from "../models/SupportCase";
import type { AppealInput } from "../schemas/appealSchema";
import type { NewCaseInput } from "../schemas/newCaseSchema";
import type { RateCaseInput } from "../schemas/rateCaseSchema";
import type { CaseAbout } from "../models/SupportSide";

// Support (backend module `support`): a renter's or host's own requests, `/v1/support/**`. The caller is always the
// requester; staff work cases in the separate staff app.

const casePath = (caseId: string) => `/v1/support/cases/${encodeURIComponent(caseId)}`;

/** My requests, latest activity first. */
export async function getMyCases() {
  return callApi<SupportCase[]>("/v1/support/cases");
}

/** Opens a request; `bookingId` ties it to one of my trips, `listingId` (hosts) to one of my cars. */
export async function openCase(input: NewCaseInput, about: CaseAbout) {
  return callApi<SupportCase>("/v1/support/cases", {
    method: "POST",
    body: {
      topic: input.topic,
      subject: input.subject.trim(),
      message: input.message.trim(),
      bookingId: about.bookingId,
      listingId: about.listingId,
    },
  });
}

/**
 * Appeals our team's suspension or termination of my account (support v6): a case with the topic APPEAL, handled by
 * someone other than the person who decided.
 */
export async function openAppeal(input: AppealInput) {
  return callApi<SupportCase>("/v1/support/cases", {
    method: "POST",
    body: { topic: "APPEAL", subject: input.subject, message: input.message.trim(), bookingId: null },
  });
}

/** A request with the latest page of its thread, in one round trip (the case page loads and polls this). */
export async function getCaseThread(caseId: string): Promise<ApiResult<CaseThread>> {
  const [supportCase, page] = await Promise.all([
    callApi<SupportCase>(casePath(caseId)),
    callApi<CaseMessagePage>(`${casePath(caseId)}/messages`),
  ]);
  if (!supportCase.ok) {
    return supportCase;
  }
  if (!page.ok) {
    return page;
  }
  return { ok: true, data: { supportCase: supportCase.data, page: page.data } };
}

/** Older messages, before the given sequence. */
export async function getOlderMessages(caseId: string, before: number) {
  return callApi<CaseMessagePage>(`${casePath(caseId)}/messages?before=${before}`);
}

export async function writeMessage(caseId: string, text: string, photoIds: string[]) {
  return callApi<CaseMessage>(`${casePath(caseId)}/messages`, {
    method: "POST",
    body: { text: text.trim() || null, photoIds },
  });
}

export async function markCaseRead(caseId: string, upToSequence: number) {
  return callApi<SupportCase>(`${casePath(caseId)}/read-marker`, { method: "PUT", body: { upToSequence } });
}

/** I say my problem is solved. */
export async function solveCase(caseId: string) {
  return callApi<SupportCase>(`${casePath(caseId)}/resolution`, { method: "POST" });
}

export async function rateCase(caseId: string, input: RateCaseInput) {
  return callApi<SupportCase>(`${casePath(caseId)}/satisfaction`, {
    method: "PUT",
    body: { rating: input.rating, comment: input.comment.trim() === "" ? null : input.comment.trim() },
  });
}

/** How many of my requests have a reply I haven't read. */
export async function getUnreadCases() {
  return callApi<{ cases: number }>("/v1/support/unread");
}
