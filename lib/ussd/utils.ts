/** Small pure helpers shared across the engine and UI. */

export const uid = () => Math.random().toString(36).slice(2, 10);

export const newSessionId = () =>
  "USSD_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);

export const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const money = (n: number) => "UGX " + (n || 0).toLocaleString("en-US");

export const firstLine = (s: string) => (s || "").split("\n")[0].slice(0, 48);

export function prettyJson(s?: string): string {
  if (!s) return "";
  try {
    return JSON.stringify(JSON.parse(s), null, 2);
  } catch {
    return s;
  }
}
