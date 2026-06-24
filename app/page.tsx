"use client";

import { useState } from "react";
import { Phone as PhoneIcon, Settings, Sun, Moon, Wifi, Terminal } from "lucide-react";
import { useUssd } from "@/hooks/useUssd";
import { usePersistedUi } from "@/hooks/usePersistedUi";
import { Phone } from "@/components/phone/Phone";
import { DevPanel } from "@/components/DevPanel";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { DARK_PANEL_THEME, LIGHT_PANEL_THEME } from "@/components/panel-theme";

const LAYOUT_MAX_WIDTH = 1100;
const LAYOUT_PAD_X = 16;

const THEMES = {
  dark: { appBg: "#0a0f1a", ...DARK_PANEL_THEME },
  light: { appBg: "#e9edf3", ...LIGHT_PANEL_THEME },
} as const;

export default function Page() {
  const ctrl = useUssd();
  const { themeName, setThemeName, panelOpen, setPanelOpen } = usePersistedUi();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { config, setConfig } = ctrl;
  const t = THEMES[themeName];

  return (
    <main style={{ background: t.appBg, color: t.text, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        className="flex items-center justify-between"
        style={{
          padding: `16px ${LAYOUT_PAD_X}px 0`,
          maxWidth: LAYOUT_MAX_WIDTH,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{ width: 38, height: 38, background: t.accent, color: "#04231a" }}
          >
            <PhoneIcon size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 800, letterSpacing: -0.3 }}>USSD Simulator</h1>
            <p style={{ fontSize: 11, color: t.dim }}>Feature-phone session tester for USSD APIs</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="flex items-center gap-1 rounded-full"
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "5px 10px",
              background: config.mockMode ? t.accentDim : t.chip,
              color: config.mockMode ? t.accent : t.dim,
              border: `1px solid ${t.border}`,
            }}
          >
            <Wifi size={12} /> {config.mockMode ? "Mock mode" : "Live API"}
          </span>
          <button
            onClick={() => setPanelOpen((o) => !o)}
            aria-label={panelOpen ? "Hide developer panel" : "Show developer panel"}
            aria-pressed={panelOpen}
            className="flex items-center gap-1.5 rounded-lg"
            style={{
              height: 36,
              padding: "0 10px",
              background: panelOpen ? t.accentDim : t.chip,
              border: `1px solid ${panelOpen ? t.accent : t.border}`,
              color: panelOpen ? t.accent : t.text,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            <Terminal size={15} /> Logs
          </button>
          <button
            onClick={() => setThemeName(themeName === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="flex items-center justify-center rounded-lg"
            style={{
              width: 36,
              height: 36,
              background: t.chip,
              border: `1px solid ${t.border}`,
              color: t.text,
            }}
          >
            {themeName === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="flex items-center justify-center rounded-lg"
            style={{
              width: 36,
              height: 36,
              background: t.chip,
              border: `1px solid ${t.border}`,
              color: t.text,
            }}
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <div
        className={
          "mx-auto flex w-full flex-1 flex-wrap gap-5 " +
          (panelOpen ? "items-start" : "items-center justify-center")
        }
        style={{
          padding: `24px ${LAYOUT_PAD_X}px 32px`,
          maxWidth: LAYOUT_MAX_WIDTH,
        }}
      >
        <Phone ctrl={ctrl} theme={t} />
        {panelOpen && <DevPanel ctrl={ctrl} theme={t} />}
      </div>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={config}
        setConfig={setConfig}
        theme={t}
      />
    </main>
  );
}
