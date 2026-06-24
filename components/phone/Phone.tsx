"use client";

import { Phone as PhoneIcon, PhoneOff, ChevronUp, ChevronDown } from "lucide-react";
import { PhoneScreen } from "./PhoneScreen";
import { Keypad } from "./Keypad";
import { SoftKey } from "./SoftKey";
import type { UssdController } from "@/hooks/useUssd";

const BODY = "#1c2026";
const BODY_HI = "#2a3038";
const KEY = "#2d333c";

type PhoneTheme = { dim: string };

export function Phone({ ctrl, theme }: { ctrl: UssdController; theme: PhoneTheme }) {
  const { screen, scrollRef, actions } = ctrl;

  return (
    <div style={{ width: 328, flexShrink: 0 }}>
      <div
        style={{
          background: `linear-gradient(160deg, ${BODY_HI}, ${BODY})`,
          borderRadius: 30,
          padding: "14px 14px 16px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {/* earpiece + brand */}
        <div className="flex items-center justify-between" style={{ padding: "0 4px 8px" }}>
          <span style={{ width: 28, height: 4, borderRadius: 2, background: "#000", opacity: 0.4 }} />
          <span style={{ fontSize: 10, color: "#7c8696", fontWeight: 700, letterSpacing: 1 }}>
            NOKLA
          </span>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#000", opacity: 0.4 }} />
        </div>

        <PhoneScreen s={screen} scrollRef={scrollRef} />

        {/* nav cluster: OK | up/down | clear */}
        <div className="flex items-center justify-between" style={{ margin: "12px 4px 6px" }}>
          <SoftKey label="OK" color="#3a414c" onPress={actions.pressSend} ariaLabel="OK" />
          <div className="flex flex-col items-center" style={{ gap: 2 }}>
            <button
              aria-label="Scroll up"
              onClick={() => actions.scrollScreen(-1)}
              className="flex items-center justify-center"
              style={{ width: 34, height: 22, borderRadius: 8, background: KEY, color: "#cbd5e1" }}
            >
              <ChevronUp size={16} />
            </button>
            <button
              aria-label="Scroll down"
              onClick={() => actions.scrollScreen(1)}
              className="flex items-center justify-center"
              style={{ width: 34, height: 22, borderRadius: 8, background: KEY, color: "#cbd5e1" }}
            >
              <ChevronDown size={16} />
            </button>
          </div>
          <SoftKey label="C" color="#3a414c" onPress={actions.pressClear} ariaLabel="Clear" />
        </div>

        {/* call / end */}
        <div className="flex items-center justify-between" style={{ margin: "0 4px 12px" }}>
          <SoftKey
            label={<PhoneIcon size={16} />}
            color="#16a34a"
            onPress={actions.pressSend}
            ariaLabel="Call / Send"
          />
          <SoftKey
            label={<PhoneOff size={16} />}
            color="#dc2626"
            onPress={actions.pressEnd}
            ariaLabel="End"
          />
        </div>

        <Keypad onDigit={actions.pressDigit} />
      </div>

      <p className="mt-2.5 text-center" style={{ fontSize: 10, color: theme.dim }}>
        Keyboard: 0–9 · * · # · Enter = send · Backspace = clear · Esc = end · ↑↓ scroll
      </p>
    </div>
  );
}
