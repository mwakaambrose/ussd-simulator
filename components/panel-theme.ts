/** Shared theme tokens for dev panels and the settings drawer. */
export type PanelTheme = {
  panel: string;
  border: string;
  text: string;
  dim: string;
  accent: string;
  accentDim: string;
  chip: string;
  input: string;
  inputBorder: string;
  code: string;
  codeText: string;
};

export const DARK_PANEL_THEME: PanelTheme = {
  panel: "#111827",
  border: "#1f2a3b",
  text: "#e2e8f0",
  dim: "#8b98ac",
  accent: "#10b981",
  accentDim: "#0c3a2c",
  chip: "#1b2435",
  input: "#0b1220",
  inputBorder: "#2a3850",
  code: "#080d16",
  codeText: "#a7f3d0",
};

export const LIGHT_PANEL_THEME: PanelTheme = {
  panel: "#ffffff",
  border: "#dde3ec",
  text: "#0f172a",
  dim: "#64748b",
  accent: "#0d9488",
  accentDim: "#ccfbf1",
  chip: "#eef2f7",
  input: "#f6f8fb",
  inputBorder: "#cbd5e1",
  code: "#0b1220",
  codeText: "#0d9488",
};
