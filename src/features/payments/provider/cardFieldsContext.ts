"use client";

import { createContext, type ComponentType } from "react";
import type { CardFieldsHandle } from "./cardFieldsContract";

/** Set by the chosen provider: its handle and its fields component. */
export type CardFieldsContextValue = {
  handle: CardFieldsHandle;
  Fields: ComponentType<{ disabled?: boolean }>;
};

export const CardFieldsContext = createContext<CardFieldsContextValue | null>(null);
