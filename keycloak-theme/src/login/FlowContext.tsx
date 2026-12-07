import { createContext, useContext } from "react";
import type { ShowKcContext } from "./flow";

const ShowKcContextContext = createContext<ShowKcContext | null>(null);

/** Lets a page swap in another realm's kcContext without reloading (see flow.ts). */
export const FlowProvider = ShowKcContextContext.Provider;

export function useShowKcContext(): ShowKcContext | null {
  return useContext(ShowKcContextContext);
}
