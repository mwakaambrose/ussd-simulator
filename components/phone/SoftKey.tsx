"use client";

import { useState, type ReactNode } from "react";

export function SoftKey({
  label,
  color,
  onPress,
  ariaLabel,
}: {
  label: ReactNode;
  color: string;
  onPress: () => void;
  ariaLabel?: string;
}) {
  const [down, setDown] = useState(false);
  return (
    <button
      aria-label={ariaLabel}
      onMouseDown={() => setDown(true)}
      onMouseUp={() => setDown(false)}
      onMouseLeave={() => setDown(false)}
      onClick={onPress}
      className="flex items-center justify-center rounded-full"
      style={{
        width: 58,
        height: 38,
        color: "#fff",
        fontSize: 11,
        fontWeight: 700,
        background: `linear-gradient(180deg, ${color}, ${color}cc)`,
        boxShadow: down ? "inset 0 2px 5px rgba(0,0,0,0.5)" : "0 2px 0 rgba(0,0,0,0.4)",
        transform: down ? "translateY(1px)" : "none",
      }}
    >
      {label}
    </button>
  );
}
