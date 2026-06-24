"use client";

import { KeypadKey } from "./KeypadKey";

const KEYS: { main: string; sub?: string }[] = [
  { main: "1" },
  { main: "2", sub: "ABC" },
  { main: "3", sub: "DEF" },
  { main: "4", sub: "GHI" },
  { main: "5", sub: "JKL" },
  { main: "6", sub: "MNO" },
  { main: "7", sub: "PQRS" },
  { main: "8", sub: "TUV" },
  { main: "9", sub: "WXYZ" },
  { main: "*", sub: "+" },
  { main: "0", sub: "␣" },
  { main: "#" },
];

export function Keypad({ onDigit }: { onDigit: (d: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {KEYS.map((k) => (
        <KeypadKey key={k.main} main={k.main} sub={k.sub} onPress={() => onDigit(k.main)} />
      ))}
    </div>
  );
}
