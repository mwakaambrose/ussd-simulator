"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_CONFIG,
  createSession,
  gatewayStep,
  uid,
  delay,
} from "@/lib/ussd";
import type {
  USSDConfig,
  SessionRecord,
  LogEntry,
  ResponseType,
  ScreenMode,
  ScreenState,
  SessionStatus,
} from "@/lib/ussd";
import {
  loadPersistedState,
  patchPersisted,
  type ActiveSnapshot,
} from "@/lib/storage/persist";

/**
 * Owns all USSD session state and exposes the actions the phone UI needs.
 * The engine (lib/ussd) does the protocol work; this hook is the glue that
 * tracks screen mode, the current input buffer, timeouts, logs and history.
 */
export function useUssd() {
  const [config, setConfig] = useState<USSDConfig>(DEFAULT_CONFIG);

  const [mode, setMode] = useState<ScreenMode>("home");
  const [dial, setDial] = useState("");
  const [message, setMessage] = useState("");
  const [responseType, setResponseType] = useState<ResponseType | null>(null);
  const [busy, setBusy] = useState(false);
  const [replaying, setReplaying] = useState(false);

  const [session, setSession] = useState<SessionRecord | null>(null);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [clock, setClock] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const deadline = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Latest state, readable by stable callbacks without re-binding listeners.
  const stateRef = useRef<{
    mode: ScreenMode;
    dial: string;
    responseType: ResponseType | null;
    busy: boolean;
    replaying: boolean;
    session: SessionRecord | null;
    config: USSDConfig;
  }>({ mode, dial, responseType, busy, replaying, session, config });
  stateRef.current = { mode, dial, responseType, busy, replaying, session, config };

  /* ---- restore from localStorage on mount ---- */
  useEffect(() => {
    const stored = loadPersistedState();
    if (stored) {
      setConfig(stored.config);
      setSessions(stored.sessions);
      setLogs(stored.logs);
      const a = stored.active;
      if (a && a.mode !== "loading") {
        setSession(a.session);
        setMode(a.mode);
        setMessage(a.message);
        setResponseType(a.responseType);
        setDial(a.dial);
      }
    }
    setHydrated(true);
  }, []);

  /* ---- persist config, logs, sessions to localStorage (debounced) ---- */
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const active: ActiveSnapshot | undefined =
        session && (mode === "ussd" || mode === "dial")
          ? { session, mode, dial, message, responseType }
          : undefined;
      patchPersisted({ config, sessions, logs, active });
    }, 350);
    return () => clearTimeout(timer);
  }, [hydrated, config, sessions, logs, session, mode, dial, message, responseType]);

  /* ---- live status-bar clock ---- */
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const pushLogs = useCallback((entries: LogEntry[]) => {
    setLogs((prev) => [...prev, ...entries]);
    setSession((prev) => (prev ? { ...prev, logs: [...prev.logs, ...entries] } : prev));
  }, []);

  const armDeadline = useCallback(() => {
    deadline.current = Date.now() + stateRef.current.config.sessionTimeoutSec * 1000;
  }, []);

  const endSession = useCallback((status: SessionStatus, finalMsg?: string) => {
    deadline.current = null;
    setBusy(false);
    setResponseType("END");
    if (finalMsg) setMessage(finalMsg);
    setSession((prev) => {
      if (!prev) return prev;
      const closed: SessionRecord = {
        ...prev,
        status,
        endedAt: Date.now(),
        screens: finalMsg ? [...prev.screens, finalMsg] : prev.screens,
      };
      setSessions((all) => [...all, closed]);
      return closed;
    });
  }, []);

  /* ---- session-timeout countdown for open (CON) menus ---- */
  useEffect(() => {
    if (responseType !== "CON" || busy) {
      setCountdown(null);
      return;
    }
    const id = setInterval(() => {
      if (deadline.current == null) return;
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setCountdown(left);
      if (left <= 0) {
        deadline.current = null;
        endSession("timeout", "Session timed out.\nPlease dial again.");
      }
    }, 500);
    return () => clearInterval(id);
  }, [responseType, busy, endSession]);

  /** Core driver: one round trip with the gateway, then update screen state. */
  const runStep = useCallback(
    async (sess: SessionRecord, inputs: string[]) => {
      const cfg = stateRef.current.config;
      const text = inputs.join("*");
      setBusy(true);
      setMode("loading");
      deadline.current = null;

      const { logs: stepLogs, parsed } = await gatewayStep(cfg, sess, text);
      pushLogs(stepLogs);

      setMessage(parsed.message);
      setResponseType(parsed.type);
      setMode("ussd");
      setDial("");
      setBusy(false);
      setSession((prev) =>
        prev ? { ...prev, inputs, screens: [...prev.screens, parsed.message] } : prev,
      );
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: 0 }));

      if (parsed.type === "CON") {
        armDeadline();
        setSession((prev) => (prev ? { ...prev, status: "active" } : prev));
      } else {
        const isErr = /Connection problem|Service request timed out|Service temporarily unavailable/i.test(
          parsed.message,
        );
        endSession(isErr ? "error" : "ended");
      }
    },
    [pushLogs, armDeadline, endSession],
  );

  /** Dial a fresh USSD code (initial request, text=""). */
  const startDial = useCallback(
    async (code: string) => {
      if (!code) return;
      const cfg = stateRef.current.config;
      const sess = createSession(cfg.phoneNumber, code);
      setSession(sess);
      setLogs([]);
      pushLogs([{ id: uid(), ts: Date.now(), kind: "system", text: `Session ${sess.sessionId} started` }]);
      await runStep(sess, []);
    },
    [pushLogs, runStep],
  );

  const goHome = useCallback(() => {
    deadline.current = null;
    setMode("home");
    setDial("");
    setMessage("");
    setResponseType(null);
    setBusy(false);
  }, []);

  /* ---- keypad actions, shared by on-screen buttons and physical keyboard ---- */

  const pressDigit = useCallback((d: string) => {
    const st = stateRef.current;
    if (st.busy || st.replaying) return;
    if (st.mode === "home") setMode("dial");
    if (st.mode === "ussd" && st.responseType !== "CON") return;
    setDial((v) => v + d);
  }, []);

  const pressClear = useCallback(() => {
    const st = stateRef.current;
    if (st.busy || st.replaying) return;
    setDial((v) => {
      const next = v.slice(0, -1);
      if (next === "" && st.mode === "dial") setMode("home");
      return next;
    });
  }, []);

  const pressSend = useCallback(() => {
    const st = stateRef.current;
    if (st.busy || st.replaying) return;
    if (st.mode === "ussd" && st.responseType === "END") {
      goHome();
      return;
    }
    if (st.mode === "home" || st.mode === "dial") {
      startDial(st.dial.trim());
      return;
    }
    if (st.mode === "ussd" && st.responseType === "CON") {
      if (!st.dial) return;
      const inputs = [...(st.session?.inputs ?? []), st.dial];
      if (st.session) runStep(st.session, inputs);
    }
  }, [goHome, startDial, runStep]);

  const pressEnd = useCallback(() => {
    const st = stateRef.current;
    if (st.replaying) return;
    if (
      st.session &&
      (st.session.status === "active" || st.session.status === "dialing") &&
      st.responseType !== "END"
    ) {
      endSession("ended", "Session ended.");
    }
    setTimeout(goHome, 60);
  }, [endSession, goHome]);

  const scrollScreen = useCallback((dir: number) => {
    scrollRef.current?.scrollBy({ top: dir * 44, behavior: "smooth" });
  }, []);

  /* ---- physical keyboard support ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /input|textarea|select/i.test(target.tagName)) return;
      if (/^[0-9]$/.test(e.key)) {
        pressDigit(e.key);
        e.preventDefault();
      } else if (e.key === "*" || e.key === "#") {
        pressDigit(e.key);
        e.preventDefault();
      } else if (e.key === "Enter") {
        pressSend();
        e.preventDefault();
      } else if (e.key === "Backspace") {
        pressClear();
        e.preventDefault();
      } else if (e.key === "Escape") {
        pressEnd();
        e.preventDefault();
      } else if (e.key === "ArrowUp") {
        scrollScreen(-1);
        e.preventDefault();
      } else if (e.key === "ArrowDown") {
        scrollScreen(1);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pressDigit, pressSend, pressClear, pressEnd, scrollScreen]);

  /* ---- replay a completed session step by step ---- */
  const replaySession = useCallback(
    async (rec: SessionRecord) => {
      if (stateRef.current.replaying || stateRef.current.busy) return;
      setReplaying(true);
      goHome();
      await delay(300);
      const cfg = stateRef.current.config;
      const sess = createSession(cfg.phoneNumber, rec.serviceCode);
      setSession(sess);
      setLogs([]);
      pushLogs([{ id: uid(), ts: Date.now(), kind: "system", text: `Replaying ${rec.serviceCode}` }]);
      await runStep(sess, []);
      let acc: string[] = [];
      for (const input of rec.inputs) {
        await delay(900);
        acc = [...acc, input];
        setDial(input);
        await delay(300);
        await runStep(sess, acc);
      }
      setReplaying(false);
    },
    [goHome, pushLogs, runStep],
  );

  const clearSessions = useCallback(() => {
    setSessions([]);
    patchPersisted({ sessions: [] });
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob(
      [
        JSON.stringify(
          { exportedAt: new Date().toISOString(), config: stateRef.current.config, sessions },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ussd-sessions-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [sessions]);

  const screen: ScreenState = {
    mode,
    dial,
    message,
    responseType,
    busy,
    countdown,
    carrier: config.carrier,
    clock,
  };

  return {
    config,
    setConfig,
    screen,
    session,
    sessions,
    logs,
    replaying,
    scrollRef,
    actions: {
      pressDigit,
      pressClear,
      pressSend,
      pressEnd,
      scrollScreen,
      replaySession,
      exportJson,
      clearSessions,
      goHome,
    },
  };
}

export type UssdController = ReturnType<typeof useUssd>;
