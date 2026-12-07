"use server";

import { callApi } from "@/lib/api/serverApi";
import type { Conversation } from "../models/Conversation";
import type { Message } from "../models/Message";
import type { MessagePage } from "../models/MessagePage";
import type { RealtimeTicket } from "../models/RealtimeEvent";
import { PAGE_SIZE } from "../models/reactions";

// Messaging (`/v1/conversations`, `/v1/messaging`), backend module `messaging`: the renter and host chat.

const conversation = (id: string) => `/v1/conversations/${encodeURIComponent(id)}`;

/** My inbox, newest activity first. */
export async function getInbox() {
  return callApi<Conversation[]>("/v1/conversations");
}

/** One conversation and its latest messages: one server action, two calls fanned out on the server. */
export async function openConversation(id: string) {
  const [details, page] = await Promise.all([
    callApi<Conversation>(conversation(id)),
    callApi<MessagePage>(`${conversation(id)}/messages?limit=${PAGE_SIZE}`),
  ]);
  if (!details.ok) {
    return details;
  }
  if (!page.ok) {
    return page;
  }
  return { ok: true as const, data: { conversation: details.data, page: page.data } };
}

/** The page of history before `before` (a sequence), or the latest page. */
export async function getMessages(id: string, before?: number) {
  const cursor = before === undefined ? "" : `&before=${before}`;
  return callApi<MessagePage>(`${conversation(id)}/messages?limit=${PAGE_SIZE}${cursor}`);
}

/** My conversation with this host (I'm a renter) or renter (I'm a host). */
export async function findConversationWith(counterpartId: string) {
  return callApi<Conversation>(`/v1/conversations/with/${encodeURIComponent(counterpartId)}`);
}

/** Sends text, photos (Media image ids, uploaded as PUBLIC) or both. */
export async function sendMessage(id: string, text: string, photoIds: string[]) {
  return callApi<Message>(`${conversation(id)}/messages`, { method: "POST", body: { text, photoIds } });
}

/** Puts my reaction on a message (replacing mine), or takes it back when `emoji` is null. */
export async function setReaction(id: string, messageId: string, emoji: string | null) {
  const path = `${conversation(id)}/messages/${encodeURIComponent(messageId)}/reaction`;
  return emoji === null
    ? callApi<Message>(path, { method: "DELETE" })
    : callApi<Message>(path, { method: "PUT", body: { emoji } });
}

/** I have seen every message up to `upToSequence`. */
export async function markRead(id: string, upToSequence: number) {
  return callApi<Conversation>(`${conversation(id)}/read-marker`, { method: "PUT", body: { upToSequence } });
}

/** A single-use ticket for the WebSocket CONNECT frame: the access token itself never reaches the browser. */
export async function getRealtimeTicket() {
  return callApi<RealtimeTicket>("/v1/messaging/realtime-tickets", { method: "POST" });
}
