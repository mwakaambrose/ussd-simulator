"use client";

import type { RefObject } from "react";
import type { ScreenState } from "@/lib/ussd";

/**
 * Portrait QVGA proportions (240×320) scaled up — tall enough for multi-line USSD menus.
 * At ~288px inner bezel width, height ≈ 384–400px reads like Nokia 225 / KaiOS.
 */
export const SCREEN_HEIGHT = 400;

const SYS_BLUE = "#0066cc";
const SYS_HEADER = "#1a1a2e";

const WALLPAPER_HOME =
  "radial-gradient(120% 90% at 20% 0%, #7c3aed 0%, transparent 50%), radial-gradient(90% 70% at 80% 10%, #06b6d4 0%, transparent 45%), linear-gradient(165deg, #312e81 0%, #1e3a5f 55%, #0c4a6e 100%)";
const WALLPAPER_DIAL = "linear-gradient(165deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)";

/**
 * Color feature-phone display (Nokia 225 / KaiOS): wallpaper home screen,
 * dialer overlay, and full-screen USSD session UI.
 */
export function PhoneScreen({
  s,
  scrollRef,
}: {
  s: ScreenState;
  scrollRef: RefObject<HTMLDivElement>;
}) {
  const today = new Date().toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const inUssd = s.mode === "ussd" || s.mode === "loading";
  const wallpaper = s.mode === "dial" ? WALLPAPER_DIAL : WALLPAPER_HOME;

  return (
    <div
      className="relative flex flex-col overflow-hidden"
      style={{
        height: SCREEN_HEIGHT,
        borderRadius: 10,
        boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.4)",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', 'Nokia Pure Text', sans-serif",
        background: inUssd ? "#f0f0f0" : wallpaper,
      }}
    >
      {/* status bar on wallpaper modes */}
      {!inUssd && <StatusBar carrier={s.carrier} clock={s.clock} light />}

      {/* main viewport */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {s.mode === "home" && (
          <div className="flex h-full flex-col items-center px-4 pt-8 text-white">
            <div className="flex flex-1 flex-col items-center justify-center">
              <div style={{ fontSize: 48, fontWeight: 300, lineHeight: 1, letterSpacing: -1 }}>
                {s.clock || "--:--"}
              </div>
              <div style={{ fontSize: 13, opacity: 0.88, marginTop: 6 }}>{today}</div>
            </div>

            <div
              className="mb-6 w-full rounded-full px-4 py-2.5 text-center"
              style={{
                background: "rgba(0,0,0,0.28)",
                fontSize: 12,
                backdropFilter: "blur(6px)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              Dial a USSD code, e.g. <b>*165#</b>
            </div>

            <div className="mb-4 flex w-full items-center justify-around">
              {["☎", "✉", "📷", "⚙"].map((icon, i) => (
                <div
                  key={i}
                  className="flex items-center justify-center rounded-2xl"
                  style={{
                    width: 48,
                    height: 48,
                    background: "rgba(255,255,255,0.14)",
                    fontSize: 19,
                    backdropFilter: "blur(4px)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  {icon}
                </div>
              ))}
            </div>
          </div>
        )}

        {s.mode === "dial" && (
          <div className="flex h-full flex-col items-center justify-center px-4 text-white">
            <div
              className="text-center"
              style={{ fontSize: 32, fontWeight: 600, letterSpacing: 1.5, wordBreak: "break-all" }}
            >
              {s.dial}
            </div>
            <div style={{ fontSize: 12, opacity: 0.55, marginTop: 20 }}>
              Press the green key to dial
            </div>
          </div>
        )}

        {inUssd && (
          <div className="flex h-full flex-col" style={{ background: "#f5f5f5" }}>
            <div
              className="flex shrink-0 items-center justify-between px-3"
              style={{ height: 30, background: SYS_HEADER, color: "#fff" }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.2 }}>USSD message</span>
              <span style={{ fontSize: 10, opacity: 0.65 }}>{s.carrier}</span>
            </div>

            <div
              ref={scrollRef}
              className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5"
              style={{ color: "#1a1a1a", background: "#ffffff" }}
            >
              {s.mode === "loading" ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div
                    className="rounded-full"
                    style={{
                      width: 30,
                      height: 30,
                      border: "3px solid #e2e8f0",
                      borderTopColor: SYS_BLUE,
                      animation: "ussd-spin 0.8s linear infinite",
                    }}
                  />
                  <div style={{ fontSize: 13, color: "#64748b", marginTop: 14 }}>
                    Running USSD code…
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 14, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{s.message}</div>
              )}
            </div>

            {s.mode === "ussd" && s.responseType === "CON" && !s.busy && (
              <div style={{ borderTop: "1px solid #e2e8f0", background: "#f8fafc" }}>
                <div className="px-3 py-2.5">
                  <div
                    className="rounded-md px-3 py-2"
                    style={{
                      background: "#fff",
                      border: "1.5px solid #cbd5e1",
                      fontSize: 15,
                      fontWeight: 600,
                      color: s.dial ? "#0f172a" : "#94a3b8",
                      minHeight: 36,
                    }}
                  >
                    {s.dial || "Enter option…"}
                  </div>
                </div>
                {s.countdown != null && (
                  <div
                    style={{
                      fontSize: 10,
                      color: "#94a3b8",
                      textAlign: "right",
                      padding: "0 12px 8px",
                    }}
                  >
                    Session ends in {s.countdown}s
                  </div>
                )}
              </div>
            )}

            <div
              className="flex shrink-0 items-center justify-between px-3"
              style={{
                height: 26,
                background: "#f0f0f0",
                borderTop: "1px solid #e2e8f0",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              <span style={{ color: SYS_BLUE }}>
                {s.mode === "loading" ? "" : s.responseType === "CON" ? "Send" : "OK"}
              </span>
              <span style={{ color: "#64748b" }}>
                {s.mode === "loading" ? "" : s.responseType === "CON" ? "Clear" : "Exit"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBar({
  carrier,
  clock,
  light,
}: {
  carrier: string;
  clock: string;
  light?: boolean;
}) {
  const color = light ? "#ffffff" : "#1a1a1a";
  return (
    <div
      className="relative z-10 flex shrink-0 items-center justify-between px-2.5"
      style={{
        height: 24,
        color,
        background: light ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.92)",
      }}
    >
      <div className="flex items-center" style={{ gap: 5 }}>
        <span className="flex items-end" style={{ gap: 1.5, height: 11 }}>
          {[5, 7, 9, 11].map((h, i) => (
            <span key={i} style={{ width: 2.5, height: h, background: color, borderRadius: 1 }} />
          ))}
        </span>
        <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.95 }}>4G</span>
        <span style={{ fontSize: 10, fontWeight: 600 }}>{carrier}</span>
      </div>
      <div className="flex items-center" style={{ gap: 6 }}>
        <span style={{ fontSize: 10, fontWeight: 600 }}>{clock}</span>
        <BatteryIcon color={color} />
      </div>
    </div>
  );
}

function BatteryIcon({ color }: { color: string }) {
  return (
    <span
      className="relative inline-block"
      style={{ width: 18, height: 10, border: `1.5px solid ${color}`, borderRadius: 2 }}
    >
      <span className="absolute" style={{ inset: 1.5, right: 5, background: color }} />
      <span
        className="absolute"
        style={{ right: -3, top: 2.5, width: 1.5, height: 4, background: color }}
      />
    </span>
  );
}
