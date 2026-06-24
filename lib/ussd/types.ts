/**
 * Shared types for the USSD engine and UI.
 * Kept framework-free so the engine can be reused outside React.
 */

export type Method = "GET" | "POST";
export type PayloadFormat = "json" | "form";
export type ResponseType = "CON" | "END";
export type SessionStatus =
  | "idle"
  | "dialing"
  | "active"
  | "ended"
  | "error"
  | "timeout";

export type ScreenMode = "home" | "dial" | "ussd" | "loading";

/** Maps the four canonical USSD fields onto a provider's expected param names. */
export interface FieldMap {
  sessionId: string;
  phoneNumber: string;
  serviceCode: string;
  text: string;
}

export interface USSDConfig {
  endpoint: string;
  method: Method;
  payloadFormat: PayloadFormat;
  headers: Record<string, string>;
  timeoutMs: number;
  phoneNumber: string;
  carrier: string;
  fieldMap: FieldMap;
  sessionTimeoutSec: number;
  // Mock controls — run a full menu tree with no backend.
  mockMode: boolean;
  mockLatencyMs: number;
  mockFailRate: number; // 0..1 chance a request simulates a network failure
}

export interface ParsedResponse {
  type: ResponseType;
  message: string;
  raw: string;
}

export interface RequestMeta {
  url: string;
  method: Method;
  headers: Record<string, string>;
  body?: string;
}

/** Structured failure info for the logs panel (network / HTTP errors). */
export interface ErrorDetail {
  summary: string;
  url: string;
  method: Method | string;
  code: string;
  hints: string[];
  raw: string;
}

export interface LogEntry {
  id: string;
  ts: number;
  kind: "request" | "response" | "system" | "error";
  text: string;
  request?: RequestMeta;
  response?: { status: number; body: string; durationMs: number };
  parsed?: ParsedResponse;
  error?: ErrorDetail;
}

export interface SessionRecord {
  sessionId: string;
  phoneNumber: string;
  serviceCode: string;
  startedAt: number;
  endedAt?: number;
  status: SessionStatus;
  inputs: string[]; // user inputs accumulated this session (joined with "*")
  screens: string[]; // every screen shown to the user, in order
  logs: LogEntry[];
}

export interface TransportResult {
  status: number;
  body: string;
  durationMs: number;
  request: RequestMeta;
}

/** Snapshot the phone screen needs to render. */
export interface ScreenState {
  mode: ScreenMode;
  dial: string;
  message: string;
  responseType: ResponseType | null;
  busy: boolean;
  countdown: number | null;
  carrier: string;
  clock: string;
}

export const DEFAULT_CONFIG: USSDConfig = {
  endpoint: "https://api.example.com/ussd",
  method: "POST",
  payloadFormat: "json",
  headers: { "X-API-Key": "your-key-here" },
  timeoutMs: 10000,
  phoneNumber: "256700000000",
  carrier: "MTN UG",
  fieldMap: {
    sessionId: "sessionId",
    phoneNumber: "phoneNumber",
    serviceCode: "serviceCode",
    text: "text",
  },
  sessionTimeoutSec: 30,
  mockMode: true,
  mockLatencyMs: 700,
  mockFailRate: 0,
};
