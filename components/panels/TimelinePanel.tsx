"use client";

import type { SessionRecord } from "@/lib/ussd";
import { firstLine } from "@/lib/ussd";
import type { PanelTheme } from "@/components/panel-theme";

export function TimelinePanel({
  session,
  theme,
}: {
  session: SessionRecord | null;
  theme: PanelTheme;
}) {
  const t = theme;

  if (!session) {
    return (
      <div style={{ fontSize: 13, color: t.dim }}>No active session. Dial a code to begin.</div>
    );
  }

  const events: { label: string; detail: string; kind: "start" | "screen" | "end" }[] = [
    { label: "Session started", detail: session.sessionId, kind: "start" },
  ];
  session.screens.forEach((scr, i) => {
    events.push({
      label: i === 0 ? "Dialed " + session.serviceCode : "Input: " + (session.inputs[i - 1] ?? ""),
      detail: firstLine(scr),
      kind: "screen",
    });
  });
  if (["ended", "timeout", "error"].includes(session.status)) {
    events.push({
      label: "Session " + session.status,
      detail: session.endedAt ? new Date(session.endedAt).toLocaleTimeString() : "",
      kind: "end",
    });
  }

  const dot = (k: string) =>
    k === "end" ? "#f87171" : k === "start" ? "#60a5fa" : t.accent;

  return (
    <div className="flex flex-col">
      {events.map((e, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                marginTop: 4,
                background: dot(e.kind),
              }}
            />
            {i < events.length - 1 && (
              <span style={{ width: 2, flex: 1, background: t.border, minHeight: 18 }} />
            )}
          </div>
          <div style={{ paddingBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: t.text }}>{e.label}</div>
            <div className="font-mono" style={{ fontSize: 11, color: t.dim, wordBreak: "break-all" }}>
              {e.detail}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
