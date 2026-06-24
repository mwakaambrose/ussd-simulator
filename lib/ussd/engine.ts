import { newSessionId, uid } from "./utils";
import { mockTransport } from "./mockGateway";
import { buildFields } from "./mapping";
import {
  describeFetchError,
  describeHttpError,
  errorDetailToLogText,
  errorDetailToScreenMessage,
} from "./errors";
import type {
  USSDConfig,
  SessionRecord,
  ParsedResponse,
  TransportResult,
  LogEntry,
  RequestMeta,
} from "./types";

/** Create a fresh, empty session for a dialled service code. */
export function createSession(phoneNumber: string, serviceCode: string): SessionRecord {
  return {
    sessionId: newSessionId(),
    phoneNumber,
    serviceCode,
    startedAt: Date.now(),
    status: "dialing",
    inputs: [],
    screens: [],
    logs: [],
  };
}

/**
 * Parse a gateway response into a structured result.
 * Convention: a response begins with "CON " (keep session open) or "END "
 * (terminate). A response with no recognised prefix is treated as terminal,
 * so a misconfigured backend can never leave a session hung open.
 */
export function parseResponse(raw: string): ParsedResponse {
  const trimmed = (raw ?? "").replace(/^\uFEFF/, "").trimStart();
  if (/^CON\b/i.test(trimmed)) {
    return { type: "CON", message: trimmed.slice(3).replace(/^[ \t]/, "").trimEnd(), raw };
  }
  if (/^END\b/i.test(trimmed)) {
    return { type: "END", message: trimmed.slice(3).replace(/^[ \t]/, "").trimEnd(), raw };
  }
  return { type: "END", message: trimmed.trimEnd(), raw };
}

/** Build the full request URL, headers, and body for a gateway round trip. */
export function buildRequestMeta(
  config: USSDConfig,
  fields: Record<string, string>,
): RequestMeta {
  const headers: Record<string, string> = { ...config.headers };
  let url = config.endpoint;
  let body: string | undefined;

  if (config.method === "GET") {
    const qs = new URLSearchParams(fields).toString();
    url += (url.includes("?") ? "&" : "?") + qs;
  } else if (config.payloadFormat === "json") {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    body = JSON.stringify(fields);
  } else {
    headers["Content-Type"] = headers["Content-Type"] || "application/x-www-form-urlencoded";
    body = new URLSearchParams(fields).toString();
  }

  return { url, method: config.method, headers, body };
}

/** Forward a USSD request via the Next.js server proxy (same-origin, no CORS). */
async function proxiedTransport(
  config: USSDConfig,
  meta: RequestMeta,
): Promise<TransportResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs + 2000);
  const start = performance.now();

  try {
    const res = await fetch("/api/ussd-proxy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: meta.url,
        method: meta.method,
        headers: meta.headers,
        body: meta.body,
        timeoutMs: config.timeoutMs,
      }),
      signal: controller.signal,
    });

    const data = (await res.json()) as {
      status?: number;
      body?: string;
      durationMs?: number;
      error?: string;
      code?: string;
      url?: string;
    };

    if (!res.ok || data.error) {
      const msg = data.error || `Proxy error (HTTP ${res.status})`;
      const err = new Error(msg) as Error & { proxyCode?: string };
      err.proxyCode = data.code;
      throw err;
    }

    return {
      status: data.status ?? 0,
      body: data.body ?? "",
      durationMs: data.durationMs ?? Math.round(performance.now() - start),
      request: meta,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Live API transport — always server-proxied so external callbacks need no CORS changes. */
export async function realTransport(
  config: USSDConfig,
  meta: RequestMeta,
): Promise<TransportResult> {
  return proxiedTransport(config, meta);
}

/**
 * One round trip with the gateway (mock or real). Always returns request/response
 * logs plus a parsed result; network errors are turned into a terminal screen so
 * the UI can present them like a real failed USSD session.
 */
export async function gatewayStep(
  config: USSDConfig,
  session: SessionRecord,
  text: string,
): Promise<{ logs: LogEntry[]; parsed: ParsedResponse }> {
  const fields = buildFields(config, session, text);
  const requestMeta = config.mockMode
    ? {
        url: "(mock gateway)",
        method: config.method,
        headers: {} as Record<string, string>,
        body: JSON.stringify(fields),
      }
    : buildRequestMeta(config, fields);

  const reqLog: LogEntry = {
    id: uid(),
    ts: Date.now(),
    kind: "request",
    text: `→ ${requestMeta.method} ${requestMeta.url}  text="${text}"`,
    request: requestMeta,
  };

  try {
    const result = config.mockMode
      ? await mockTransport(config, session, text)
      : await realTransport(config, requestMeta);

    if (!config.mockMode && result.status >= 400) {
      const detail = describeHttpError(result.status, result.body, {
        url: requestMeta.url,
        method: requestMeta.method,
      });
      const errLog: LogEntry = {
        id: uid(),
        ts: Date.now(),
        kind: "error",
        text: errorDetailToLogText(detail),
        response: {
          status: result.status,
          body: result.body,
          durationMs: result.durationMs,
        },
        error: detail,
      };
      return {
        logs: [reqLog, errLog],
        parsed: {
          type: "END",
          message: errorDetailToScreenMessage(detail),
          raw: result.body,
        },
      };
    }

    const parsed = parseResponse(result.body);
    const respLog: LogEntry = {
      id: uid(),
      ts: Date.now(),
      kind: "response",
      text: `← ${result.status} ${parsed.type} (${result.durationMs}ms)`,
      response: { status: result.status, body: result.body, durationMs: result.durationMs },
      parsed,
    };
    return { logs: [reqLog, respLog], parsed };
  } catch (err) {
    const detail = describeFetchError(err, {
      url: requestMeta.url,
      method: requestMeta.method,
      timeoutMs: config.timeoutMs,
    });
    const errLog: LogEntry = {
      id: uid(),
      ts: Date.now(),
      kind: "error",
      text: errorDetailToLogText(detail),
      request: requestMeta,
      error: detail,
    };
    return {
      logs: [reqLog, errLog],
      parsed: {
        type: "END",
        message: errorDetailToScreenMessage(detail),
        raw: detail.raw,
      },
    };
  }
}
