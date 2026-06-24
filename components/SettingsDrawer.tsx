"use client";

import { X } from "lucide-react";
import { ConfigPanel } from "./panels/ConfigPanel";
import type { USSDConfig } from "@/lib/ussd";
import type { PanelTheme } from "@/components/panel-theme";

export function SettingsDrawer({
  open,
  onClose,
  config,
  setConfig,
  theme,
}: {
  open: boolean;
  onClose: () => void;
  config: USSDConfig;
  setConfig: (c: USSDConfig) => void;
  theme: PanelTheme & { appBg?: string };
}) {
  const t = theme;

  return (
    <>
      <div
        onClick={onClose}
        className={
          "fixed inset-0 z-40 bg-black/40 transition-opacity " +
          (open ? "opacity-100" : "pointer-events-none opacity-0")
        }
      />
      <aside
        className={
          "fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col shadow-2xl transition-transform " +
          (open ? "translate-x-0" : "translate-x-full")
        }
        style={{ background: t.panel, borderLeft: `1px solid ${t.border}` }}
        role="dialog"
        aria-label="USSD configuration"
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${t.border}` }}
        >
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: t.text }}>Configuration</h2>
            <p style={{ fontSize: 11, color: t.dim }}>
              Endpoint, request mapping and session behaviour
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5"
            style={{ color: t.dim }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <ConfigPanel config={config} setConfig={setConfig} theme={t} />
        </div>
      </aside>
    </>
  );
}
