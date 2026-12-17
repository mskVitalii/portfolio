"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ViewMode = "hr" | "business" | "tech";

/** The lens a first-time visitor (and every crawler) gets. Mode-gated components
 * render this lens on the server and in the first client render, before the
 * persisted choice is read — so the server HTML holds the same content a new
 * visitor sees, instead of nothing. */
export const DEFAULT_VIEW_MODE: ViewMode = "hr";

interface ViewModeStore {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
}

export const useViewModeStore = create<ViewModeStore>()(
  persist(
    (set) => ({
      mode: DEFAULT_VIEW_MODE,
      setMode: (mode) => set({ mode }),
    }),
    { name: "portfolio-view-mode" }
  )
);

export function useViewMode() {
  const { mode, setMode } = useViewModeStore();
  return { mode, setMode };
}
