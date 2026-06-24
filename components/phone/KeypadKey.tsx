"use client";

import { useState } from "react";

const KEY = "#2d333c";
const KEY_HI = "#3a414c";

export function KeypadKey({
  main,
  sub,
  onPress,
}: {
  main: string;
  sub?: string;
  onPress: () => void;
}) {
  const [down, setDown] = useState(false);
  return (
    <button
      aria-label={`Key ${main}`}
      onMouseDown={() => setDown(true)}
      onMouseUp={() => setDown(false)}
      onMouseLeave={() => setDown(false)}
      onClick={onPress}
      className="flex select-none flex-col items-center justify-center rounded-xl"
      style={{
        height: 46,
        background: down ? KEY_HI : `linear-gradient(180deg, ${KEY_HI}, ${KEY})`,
        boxShadow: down
          ? "inset 0 2px 4px rgba(0,0,0,0.5)"
          : "0 2px 0 rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)",
        transform: down ? "translateY(1px)" : "none",
        transition: "transform 60ms, box-shadow 60ms",
      }}
    >
      <span style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 600, lineHeight: 1 }}>{main}</span>
      {sub ? (
        <span style={{ color: "#9aa6b6", fontSize: 8, letterSpacing: 1, marginTop: 2 }}>{sub}</span>
      ) : null}
    </button>
  );
}
