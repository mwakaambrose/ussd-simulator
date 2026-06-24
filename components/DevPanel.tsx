"use client";

import { useState, type ReactNode } from "react";
import { Terminal, Activity, Clock, Play } from "lucide-react";
import { LogsPanel } from "./panels/LogsPanel";
import { TimelinePanel } from "./panels/TimelinePanel";
import { SessionsPanel } from "./panels/SessionsPanel";
import type { UssdController } from "@/hooks/useUssd";
import type { PanelTheme } from "@/components/panel-theme";

type Tab = "logs" | "timeline" | "sessions";

export function DevPanel({ ctrl, theme }: { ctrl: UssdController; theme: PanelTheme }) {
  const [tab, setTab] = useState<Tab>("logs");
  const { logs, session, sessions, replaying, actions } = ctrl;
  const t = theme;

  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    { id: "logs", label: "Logs", icon: <Terminal size={14} /> },
    { id: "timeline", label: "Timeline", icon: <Activity size={14} /> },
    { id: "sessions", label: "Sessions", icon: <Clock size={14} /> },
  ];

  return (
    <div className="min-w-0 flex-1">
      <div
        className="overflow-hidden rounded-2xl"
        style={{ background: t.panel, border: `1px solid ${t.border}` }}
      >
        <div className="flex" style={{ borderBottom: `1px solid ${t.border}` }}>
          {tabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className="flex flex-1 items-center justify-center gap-1.5 px-1.5 py-3"
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: tab === tb.id ? t.accent : t.dim,
                borderBottom: tab === tb.id ? `2px solid ${t.accent}` : "2px solid transparent",
                background: tab === tb.id ? t.chip : "transparent",
              }}
            >
              {tb.icon} {tb.label}
            </button>
          ))}
        </div>
        <div className="max-h-[620px] overflow-y-auto p-4">
          {tab === "logs" && <LogsPanel logs={logs} theme={t} />}
          {tab === "timeline" && <TimelinePanel session={session} theme={t} />}
          {tab === "sessions" && (
            <SessionsPanel
              sessions={sessions}
              onReplay={actions.replaySession}
              onExport={actions.exportJson}
              onClear={actions.clearSessions}
              replaying={replaying}
              theme={t}
            />
          )}
        </div>
      </div>

      {replaying && (
        <div
          className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2"
          style={{ background: t.accentDim, color: t.accent, fontSize: 12, fontWeight: 600 }}
        >
          <Play size={14} /> Replaying session…
        </div>
      )}
    </div>
  );
}
