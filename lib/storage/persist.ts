import { DEFAULT_CONFIG } from "@/lib/ussd";
import type {
  USSDConfig,
  SessionRecord,
  LogEntry,
  ScreenMode,
  ResponseType,
} from "@/lib/ussd";

const STORAGE_KEY = "ussd-simulator:v1";
const MAX_SESSIONS = 80;
const MAX_LOGS = 600;

export interface ActiveSnapshot {
  session: SessionRecord;
  mode: ScreenMode;
  dial: string;
  message: string;
  responseType: ResponseType | null;
}

export interface PersistedAppState {
  version: 1;
  config: USSDConfig;
  sessions: SessionRecord[];
  logs: LogEntry[];
  active?: ActiveSnapshot;
  ui?: {
    theme: "dark" | "light";
    panelOpen: boolean;
  };
}

function mergeConfig(stored: USSDConfig): USSDConfig {
  return {
    ...DEFAULT_CONFIG,
    ...stored,
    fieldMap: { ...DEFAULT_CONFIG.fieldMap, ...stored.fieldMap },
    headers: stored.headers ?? DEFAULT_CONFIG.headers,
  };
}

function trim(state: PersistedAppState): PersistedAppState {
  return {
    ...state,
    sessions: state.sessions.slice(-MAX_SESSIONS),
    logs: state.logs.slice(-MAX_LOGS),
  };
}

export function loadPersistedState(): PersistedAppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedAppState;
    if (parsed.version !== 1) return null;
    return {
      ...parsed,
      config: mergeConfig(parsed.config),
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedAppState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trim(state)));
  } catch {
    // Quota exceeded or private browsing — fail silently.
  }
}

/** Merge a partial update into stored state (preserves other slices). */
export function patchPersisted(patch: Partial<Omit<PersistedAppState, "version">>): void {
  const current = loadPersistedState() ?? {
    version: 1 as const,
    config: DEFAULT_CONFIG,
    sessions: [],
    logs: [],
  };
  savePersistedState({ ...current, ...patch, version: 1 });
}

export function clearPersistedState(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
