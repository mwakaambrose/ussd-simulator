import type { Method, ErrorDetail } from "./types";

export type { ErrorDetail };

export function describeFetchError(
  err: unknown,
  ctx: { url: string; method: Method; timeoutMs: number },
): ErrorDetail {
  const raw = err instanceof Error ? err.message : String(err);

  if (err instanceof DOMException && err.name === "AbortError") {
    return {
      summary: `Request timed out after ${ctx.timeoutMs}ms`,
      url: ctx.url,
      method: ctx.method,
      code: "TIMEOUT",
      hints: [
        "The callback URL did not respond within the configured timeout.",
        "Increase Timeout (ms) in settings if the backend is slow.",
        "Confirm the API is running and reachable from the simulator host.",
      ],
      raw: raw || "The operation was aborted",
    };
  }

  if (/timed out after \d+ms/i.test(raw)) {
    return {
      summary: raw,
      url: ctx.url,
      method: ctx.method,
      code: "TIMEOUT",
      hints: [
        "The simulator server could not get a response from the callback URL in time.",
        "Increase Timeout (ms) in settings or check API performance.",
      ],
      raw,
    };
  }

  const cause =
    err instanceof Error && err.cause instanceof Error
      ? err.cause.message
      : err instanceof Error && typeof err.cause === "string"
        ? err.cause
        : undefined;

  return {
    summary: raw.includes("fetch") ? "Could not reach callback URL" : raw || "Upstream request failed",
    url: ctx.url,
    method: ctx.method,
    code: raw === "Failed to fetch" ? "PROXY_ERROR" : "UPSTREAM_ERROR",
    hints: [
      "Requests are forwarded server-side — the external API does not need CORS headers.",
      "The simulator host could not complete the request to the callback URL.",
      "Check the URL is correct, the API is running, and reachable from this server (DNS, TLS, firewall).",
      "Private hostnames (e.g. .test) only work when the simulator runs on the same machine/network.",
      `Test directly: curl -X ${ctx.method} "${ctx.url}"`,
    ],
    raw: cause ? `${raw} (${cause})` : raw,
  };
}

export function describeHttpError(
  status: number,
  body: string,
  ctx: { url: string; method: Method },
): ErrorDetail {
  const snippet = body.trim().slice(0, 600) || "(empty body)";
  const hints: string[] = [
    `The callback responded with HTTP ${status}.`,
    `URL: ${ctx.url}`,
  ];

  if (status === 404) {
    hints.push("404 — route not found. Check the endpoint path in settings.");
  } else if (status === 405) {
    hints.push("405 — method not allowed. Try switching GET/POST in settings.");
  } else if (status === 419) {
    hints.push("419 — CSRF rejected the request. Exempt the USSD route on the API if applicable.");
  } else if (status === 422) {
    hints.push("422 — validation failed. Check field mapping matches what the API expects.");
  } else if (status === 500) {
    hints.push("500 — server error. Check application logs on the callback host.");
  } else if (status === 502 || status === 503) {
    hints.push(`${status} — service unavailable.`);
  }

  return {
    summary: `HTTP ${status} from callback`,
    url: ctx.url,
    method: ctx.method,
    code: `HTTP_${status}`,
    hints,
    raw: snippet,
  };
}

export function errorDetailToLogText(detail: ErrorDetail): string {
  return `✕ ${detail.summary} — ${detail.method} ${detail.url}`;
}

/** Short message shown on the simulated phone — like a real operator USSD screen. */
export function errorDetailToScreenMessage(detail: ErrorDetail): string {
  if (detail.code === "TIMEOUT") {
    return "Service request timed out.\nPlease try again later.";
  }
  if (detail.code.startsWith("HTTP_")) {
    return "Service temporarily unavailable.\nPlease try again later.";
  }
  return "Connection problem.\nUnable to reach the service.";
}
