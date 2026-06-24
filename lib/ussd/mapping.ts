import type { USSDConfig, SessionRecord } from "./types";

/**
 * Build the request field bag, renaming the four canonical fields per provider.
 * Isolated here so both the engine and the mock gateway can use it without a
 * circular dependency.
 */
export function buildFields(
  config: USSDConfig,
  session: SessionRecord,
  text: string,
): Record<string, string> {
  const m = config.fieldMap;
  return {
    [m.sessionId]: session.sessionId,
    [m.phoneNumber]: session.phoneNumber,
    [m.serviceCode]: session.serviceCode,
    [m.text]: text,
  };
}
