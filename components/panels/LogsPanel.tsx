"use client";

import { useEffect, useState } from "react";
import type { LogEntry } from "@/lib/ussd";
import { prettyJson } from "@/lib/ussd";
import type { PanelTheme } from "@/components/panel-theme";

export function LogsPanel({ logs, theme }: { logs: LogEntry[]; theme: PanelTheme }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const t = theme;

  // Auto-expand error entries for quicker debugging.
  useEffect(() => {
    setOpen((o) => {
      const next = { ...o };
      let changed = false;
      for (const l of logs) {
        if (l.kind === "error" && !next[l.id]) {
          next[l.id] = true;
          changed = true;
        }
      }
      return changed ? next : o;
    });
  }, [logs]);

  if (logs.length === 0) {
    return <div style={{ fontSize: 13, color: t.dim }}>No requests yet. Dial a code to see traffic.</div>;
  }

  const tone = (kind: LogEntry["kind"]) =>
    kind === "error"
      ? "#f87171"
      : kind === "response"
        ? t.accent
        : kind === "request"
          ? "#60a5fa"
          : t.dim;

  return (
    <div className="flex flex-col gap-2">
      {logs.map((l) => {
        const expandable = !!(l.request || l.response || l.error);
        const isOpen = open[l.id];
        return (
          <div
            key={l.id}
            style={{
              background: t.chip,
              border: `1px solid ${l.kind === "error" ? "rgba(248,113,113,0.35)" : t.border}`,
              borderRadius: 8,
            }}
          >
            <button
              onClick={() => expandable && setOpen((o) => ({ ...o, [l.id]: !o[l.id] }))}
              className="flex w-full items-start justify-between gap-2"
              style={{ padding: "8px 10px", textAlign: "left" }}
            >
              <span className="font-mono" style={{ fontSize: 11.5, color: tone(l.kind), wordBreak: "break-all" }}>
                {l.text}
              </span>
              <span style={{ fontSize: 10, color: t.dim, whiteSpace: "nowrap", flexShrink: 0 }}>
                {new Date(l.ts).toLocaleTimeString()}
              </span>
            </button>

            {expandable && isOpen && (
              <div style={{ borderTop: `1px solid ${t.border}`, padding: 10 }}>
                {l.error && (
                  <>
                    <div style={{ fontSize: 10, color: t.dim, marginBottom: 4, fontWeight: 600 }}>
                      ERROR DETAIL · {l.error.code}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#f87171",
                        fontWeight: 600,
                        marginBottom: 8,
                      }}
                    >
                      {l.error.summary}
                    </div>
                    <div className="font-mono" style={{ fontSize: 11, color: t.text, marginBottom: 8, wordBreak: "break-all" }}>
                      <span style={{ color: t.dim }}>{l.error.method}</span> {l.error.url}
                    </div>
                    {l.error.hints.length > 0 && (
                      <ul style={{ margin: "0 0 10px 0", paddingLeft: 16, fontSize: 11, color: t.dim, lineHeight: 1.5 }}>
                        {l.error.hints.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                    {l.error.raw && (
                      <>
                        <div style={{ fontSize: 10, color: t.dim, marginBottom: 3 }}>RAW MESSAGE</div>
                        <pre
                          className="font-mono"
                          style={{
                            background: t.code,
                            color: "#fca5a5",
                            fontSize: 11,
                            padding: 8,
                            borderRadius: 6,
                            overflowX: "auto",
                            whiteSpace: "pre-wrap",
                            marginBottom: l.request || l.response ? 10 : 0,
                          }}
                        >
                          {l.error.raw}
                        </pre>
                      </>
                    )}
                  </>
                )}

                {l.request && (
                  <>
                    <div style={{ fontSize: 10, color: t.dim, marginBottom: 3 }}>REQUEST PAYLOAD</div>
                    <pre
                      className="font-mono"
                      style={{
                        background: t.code,
                        color: t.codeText,
                        fontSize: 11,
                        padding: 8,
                        borderRadius: 6,
                        overflowX: "auto",
                        marginBottom: l.response ? 8 : 0,
                      }}
                    >
                      {prettyJson(l.request.body)}
                    </pre>
                  </>
                )}

                {l.response && (
                  <>
                    <div style={{ fontSize: 10, color: t.dim, marginBottom: 3 }}>
                      RAW RESPONSE {l.response.status >= 400 ? `(HTTP ${l.response.status})` : ""}
                    </div>
                    <pre
                      className="font-mono"
                      style={{
                        background: t.code,
                        color: l.response.status >= 400 ? "#fca5a5" : t.codeText,
                        fontSize: 11,
                        padding: 8,
                        borderRadius: 6,
                        overflowX: "auto",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {l.response.body || "(empty)"}
                    </pre>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
