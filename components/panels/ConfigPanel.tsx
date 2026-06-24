"use client";

import type { USSDConfig, FieldMap, Method, PayloadFormat } from "@/lib/ussd";
import { Plus, X } from "lucide-react";
import type { ReactNode, CSSProperties } from "react";
import type { PanelTheme } from "@/components/panel-theme";

function Field({ label, children, t }: { label: string; children: ReactNode; t: PanelTheme }) {
  return (
    <label className="flex flex-col gap-1">
      <span style={{ fontSize: 11, color: t.dim, fontWeight: 600 }}>{label}</span>
      {children}
    </label>
  );
}

function inputStyle(t: PanelTheme): CSSProperties {
  return {
    background: t.input,
    border: `1px solid ${t.inputBorder}`,
    color: t.text,
    borderRadius: 8,
    padding: "7px 10px",
    fontSize: 13,
    width: "100%",
    outline: "none",
  };
}

export function ConfigPanel({
  config,
  setConfig,
  theme,
}: {
  config: USSDConfig;
  setConfig: (c: USSDConfig) => void;
  theme: PanelTheme;
}) {
  const t = theme;
  const headerRows = Object.entries(config.headers);
  const set = (patch: Partial<USSDConfig>) => setConfig({ ...config, ...patch });
  const setField = (k: keyof FieldMap, v: string) =>
    set({ fieldMap: { ...config.fieldMap, [k]: v } });

  const setHeader = (i: number, key: string, value: string) => {
    const next = headerRows.map((r, idx) => (idx === i ? [key, value] : r));
    set({ headers: Object.fromEntries(next.filter(([k]) => k)) });
  };
  const addHeader = () => set({ headers: { ...config.headers, "": "" } });
  const removeHeader = (i: number) =>
    set({ headers: Object.fromEntries(headerRows.filter((_, idx) => idx !== i)) });

  const applyPreset = (preset: "at" | "json") =>
    set({
      method: "POST",
      payloadFormat: preset === "at" ? "form" : "json",
      fieldMap: {
        sessionId: "sessionId",
        phoneNumber: "phoneNumber",
        serviceCode: "serviceCode",
        text: "text",
      },
    });

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex items-center justify-between rounded-xl p-3"
        style={{
          background: config.mockMode ? t.accentDim : t.chip,
          border: `1px solid ${t.border}`,
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.text }}>Mock gateway mode</div>
          <div style={{ fontSize: 11, color: t.dim }}>Run a full menu tree with no backend.</div>
        </div>
        <button
          aria-label="Toggle mock mode"
          onClick={() => set({ mockMode: !config.mockMode })}
          style={{
            width: 46,
            height: 26,
            borderRadius: 999,
            position: "relative",
            background: config.mockMode ? t.accent : t.inputBorder,
            transition: "background 150ms",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 3,
              left: config.mockMode ? 23 : 3,
              width: 20,
              height: 20,
              borderRadius: "50%",
              background: "#fff",
              transition: "left 150ms",
              boxShadow: "0 1px 2px rgba(0,0,0,0.4)",
            }}
          />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone number" t={t}>
          <input style={inputStyle(t)} value={config.phoneNumber}
            onChange={(e) => set({ phoneNumber: e.target.value })} />
        </Field>
        <Field label="Carrier name" t={t}>
          <input style={inputStyle(t)} value={config.carrier}
            onChange={(e) => set({ carrier: e.target.value })} />
        </Field>
      </div>

      <Field label="API endpoint URL" t={t}>
        <input
          style={{ ...inputStyle(t), opacity: config.mockMode ? 0.5 : 1 }}
          placeholder="https://api.example.com/ussd"
          value={config.endpoint}
          disabled={config.mockMode}
          onChange={(e) => set({ endpoint: e.target.value })}
        />
        {!config.mockMode && (
          <span style={{ fontSize: 10, color: t.dim, lineHeight: 1.4 }}>
            Live requests are forwarded server-side — your API does not need CORS or origin allowlists.
          </span>
        )}
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="Method" t={t}>
          <select style={inputStyle(t)} value={config.method}
            onChange={(e) => set({ method: e.target.value as Method })}>
            <option value="POST">POST</option>
            <option value="GET">GET</option>
          </select>
        </Field>
        <Field label="Body format" t={t}>
          <select style={inputStyle(t)} value={config.payloadFormat}
            onChange={(e) => set({ payloadFormat: e.target.value as PayloadFormat })}>
            <option value="json">JSON</option>
            <option value="form">Form</option>
          </select>
        </Field>
        <Field label="Timeout (ms)" t={t}>
          <input type="number" style={inputStyle(t)} value={config.timeoutMs}
            onChange={(e) => set({ timeoutMs: Number(e.target.value) })} />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 11, color: t.dim, fontWeight: 600 }}>HTTP headers</span>
          <button onClick={addHeader} className="flex items-center gap-1"
            style={{ fontSize: 11, color: t.accent, fontWeight: 600 }}>
            <Plus size={13} /> Add
          </button>
        </div>
        {headerRows.length === 0 && (
          <div style={{ fontSize: 11, color: t.dim }}>No headers set.</div>
        )}
        {headerRows.map(([k, v], i) => (
          <div key={i} className="flex items-center gap-2">
            <input style={{ ...inputStyle(t), flex: 1 }} placeholder="Header" value={k}
              onChange={(e) => setHeader(i, e.target.value, v)} />
            <input style={{ ...inputStyle(t), flex: 1 }} placeholder="Value" value={v}
              onChange={(e) => setHeader(i, k, e.target.value)} />
            <button onClick={() => removeHeader(i)} style={{ color: t.dim }}><X size={15} /></button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 11, color: t.dim, fontWeight: 600 }}>Request field mapping</span>
          <div className="flex gap-2">
            <button onClick={() => applyPreset("at")} style={{ fontSize: 10, color: t.accent }}>
              Africa&apos;s Talking
            </button>
            <button onClick={() => applyPreset("json")} style={{ fontSize: 10, color: t.accent }}>
              Generic JSON
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(["sessionId", "phoneNumber", "serviceCode", "text"] as (keyof FieldMap)[]).map((k) => (
            <Field key={k} label={k} t={t}>
              <input style={inputStyle(t)} value={config.fieldMap[k]}
                onChange={(e) => setField(k, e.target.value)} />
            </Field>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Session timeout (s)" t={t}>
          <input type="number" style={inputStyle(t)} value={config.sessionTimeoutSec}
            onChange={(e) => set({ sessionTimeoutSec: Number(e.target.value) })} />
        </Field>
        {config.mockMode && (
          <Field label="Mock latency (ms)" t={t}>
            <input type="number" style={inputStyle(t)} value={config.mockLatencyMs}
              onChange={(e) => set({ mockLatencyMs: Number(e.target.value) })} />
          </Field>
        )}
      </div>

      {config.mockMode && (
        <Field label={`Simulated failure rate: ${Math.round(config.mockFailRate * 100)}%`} t={t}>
          <input
            type="range"
            min={0}
            max={100}
            value={config.mockFailRate * 100}
            onChange={(e) => set({ mockFailRate: Number(e.target.value) / 100 })}
            style={{ width: "100%", accentColor: t.accent }}
          />
        </Field>
      )}
    </div>
  );
}
