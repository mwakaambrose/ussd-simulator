"use client";

import { useEffect, useState } from "react";
import { loadPersistedState, patchPersisted } from "@/lib/storage/persist";

export function usePersistedUi() {
  const [themeName, setThemeName] = useState<"dark" | "light">("dark");
  const [panelOpen, setPanelOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = loadPersistedState();
    if (stored?.ui) {
      setThemeName(stored.ui.theme);
      setPanelOpen(stored.ui.panelOpen);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    patchPersisted({ ui: { theme: themeName, panelOpen } });
  }, [hydrated, themeName, panelOpen]);

  return { themeName, setThemeName, panelOpen, setPanelOpen, hydrated };
}
