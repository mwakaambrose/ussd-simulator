"use client";

import { Download, Play, Trash2 } from "lucide-react";
import type { SessionRecord } from "@/lib/ussd";
import type { PanelTheme } from "@/components/panel-theme";

export function SessionsPanel({
  sessions,
  onReplay,
  onExport,
  onClear,
  replaying,
  theme,
}: {
  sessions: SessionRecord[];
  onReplay: (s: SessionRecord) => void;
  onExport: () => void;
  onClear: () => void;
  replaying: boolean;
  theme: PanelTheme;
}) {
  const t = theme;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <button
          onClick={onExport}
          disabled={sessions.length === 0}
          className="flex items-center gap-1.5 rounded-lg"
          style={{
            background: t.accent,
            color: "#04231a",
            fontSize: 12,
            fontWeight: 700,
            padding: "7px 12px",
            opacity: sessions.length ? 1 : 0.5,
          }}
        >
          <Download size={14} /> Export JSON
        </button>
        <button
          onClick={onClear}
          disabled={sessions.length === 0}
          className="flex items-center gap-1.5 rounded-lg"
          style={{
            background: t.chip,
            color: t.text,
            fontSize: 12,
            fontWeight: 600,
            padding: "7px 12px",
            border: `1px solid ${t.border}`,
            opacity: sessions.length ? 1 : 0.5,
          }}
        >
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {sessions.length === 0 && (
        <div style={{ fontSize: 13, color: t.dim }}>
          Completed sessions will appear here for replay.
        </div>
      )}

      {sessions
        .slice()
        .reverse()
        .map((s) => (
          <div
            key={s.sessionId}
            className="flex items-center justify-between rounded-lg"
            style={{
              background: t.chip,
              border: `1px solid ${t.border}`,
              padding: "8px 10px",
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: 12, color: t.text }}>
                {s.serviceCode} {s.inputs.length ? "· " + s.inputs.join("*") : ""}
              </div>
              <div style={{ fontSize: 10, color: t.dim }}>
                {new Date(s.startedAt).toLocaleTimeString()} · {s.status} · {s.screens.length} screens
              </div>
            </div>
            <button
              onClick={() => onReplay(s)}
              disabled={replaying}
              className="flex items-center gap-1 rounded-md"
              style={{
                color: t.accent,
                fontSize: 11,
                fontWeight: 700,
                opacity: replaying ? 0.5 : 1,
              }}
            >
              <Play size={13} /> Replay
            </button>
          </div>
        ))}
    </div>
  );
}
