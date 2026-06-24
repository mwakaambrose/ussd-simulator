import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface ProxyRequestBody {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
}

function validateTargetUrl(raw: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid callback URL: ${raw}`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Only http:// and https:// URLs are allowed (got ${parsed.protocol})`);
  }
  return parsed;
}

/**
 * Server-side USSD proxy — all live API traffic goes through here so users can
 * debug any external callback URL without CORS or backend configuration changes.
 */
export async function POST(req: Request) {
  let payload: ProxyRequestBody;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { url, method, headers = {}, body, timeoutMs = 10000 } = payload;
  if (!url || !method) {
    return NextResponse.json({ error: "url and method are required" }, { status: 400 });
  }

  try {
    validateTargetUrl(url);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid URL" },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();

  try {
    const upstream = await fetch(url, {
      method: method.toUpperCase(),
      headers,
      body: method.toUpperCase() === "GET" ? undefined : body,
      signal: controller.signal,
      redirect: "follow",
    });
    const respBody = await upstream.text();
    return NextResponse.json({
      status: upstream.status,
      body: respBody,
      durationMs: Math.round(performance.now() - start),
    });
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === "AbortError";
    const message = aborted
      ? `Upstream timed out after ${timeoutMs}ms`
      : err instanceof Error
        ? err.message
        : "Upstream request failed";
    return NextResponse.json(
      {
        error: message,
        code: aborted ? "TIMEOUT" : "UPSTREAM_ERROR",
        url,
        durationMs: Math.round(performance.now() - start),
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timer);
  }
}
