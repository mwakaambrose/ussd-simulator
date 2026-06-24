import { delay, money } from "./utils";
import type { USSDConfig, SessionRecord, TransportResult } from "./types";
import { buildFields } from "./mapping";

/**
 * Mock USSD gateway — a self-contained menu tree so the simulator works with
 * no backend. Modelled on a community savings / mobile-money service.
 *
 * `text` is the full "*"-joined input chain, exactly like a real gateway sees,
 * e.g. "" (initial dial), "2", "2*1", "2*1*5000".
 *
 * To customise the demo flows, edit only this function — the rest of the engine
 * is provider-agnostic.
 */
export function mockGateway(serviceCode: string, text: string): string {
  const p = text === "" ? [] : text.split("*");
  const ref = () => "CHM" + Math.floor(100000 + Math.random() * 899999);

  if (p.length === 0) {
    return "CON Welcome to Chomoka USSD\n1. Check Balance\n2. Savings\n3. Loans\n4. Send Money\n5. Mini Statement";
  }

  switch (p[0]) {
    case "1":
      return `END Your savings balance is ${money(1250000)}.\nShare value: ${money(50000)}.\nThank you for using Chomoka.`;

    case "2": {
      if (p.length === 1) return "CON Savings\n1. Deposit\n2. Withdraw\n3. Statement";
      if (p[1] === "1") {
        if (p.length === 2) return "CON Enter amount to deposit:";
        const amt = Number(p[2]) || 0;
        return `END Deposit received.\nYou deposited ${money(amt)}.\nNew balance: ${money(1250000 + amt)}.`;
      }
      if (p[1] === "2") {
        if (p.length === 2) return "CON Enter amount to withdraw:";
        const amt = Number(p[2]) || 0;
        if (amt > 1250000) return `END Insufficient funds. Balance: ${money(1250000)}.`;
        return `END Withdrawal approved.\nYou withdrew ${money(amt)}.\nNew balance: ${money(1250000 - amt)}.`;
      }
      if (p[1] === "3") {
        // Deliberately long, to exercise scrolling.
        return [
          "END Recent transactions:",
          "+50,000 Deposit  12 Jun",
          "-20,000 Withdraw 10 Jun",
          "+50,000 Deposit  05 Jun",
          "+100,000 Share   01 Jun",
          "-15,000 Fee      28 May",
          "+50,000 Deposit  22 May",
          "+50,000 Deposit  15 May",
          "-30,000 Loan rep 09 May",
          "End of statement.",
        ].join("\n");
      }
      return "END Invalid option.";
    }

    case "3": {
      if (p.length === 1) return "CON Loans\n1. Apply for Loan\n2. Loan Balance\n3. Repay Loan";
      if (p[1] === "1") {
        if (p.length === 2) return "CON Enter loan amount:";
        if (p.length === 3) return `CON You requested ${money(Number(p[2]))}.\n1. Confirm\n2. Cancel`;
        if (p[3] === "1")
          return `END Loan approved!\n${money(Number(p[2]))} will reach your wallet within 24 hours.\nRef: ${ref()}`;
        return "END Loan request cancelled.";
      }
      if (p[1] === "2") return `END Outstanding loan: ${money(300000)}.\nDue date: 30 Jun 2026.`;
      if (p[1] === "3") {
        if (p.length === 2) return "CON Enter repayment amount:";
        return `END Repayment of ${money(Number(p[2]))} received. Thank you.`;
      }
      return "END Invalid option.";
    }

    case "4": {
      if (p.length === 1) return "CON Enter recipient phone number:";
      if (p.length === 2) return "CON Enter amount to send:";
      if (p.length === 3) return `CON Send ${money(Number(p[2]))} to ${p[1]}?\nEnter PIN to confirm:`;
      return `END ${money(Number(p[2]))} sent to ${p[1]} successfully.\nRef: ${ref()}`;
    }

    case "5":
      return "END Your mini statement has been sent to your phone via SMS.";

    default:
      return `END Invalid choice. Please dial ${serviceCode} again.`;
  }
}

/** Transport that resolves against the mock gateway, simulating latency/failures. */
export async function mockTransport(
  config: USSDConfig,
  session: SessionRecord,
  text: string,
): Promise<TransportResult> {
  const start = performance.now();
  await delay(config.mockLatencyMs);
  if (Math.random() < config.mockFailRate) {
    throw new DOMException("Simulated network failure", "NetworkError");
  }
  const body = mockGateway(session.serviceCode, text);
  return {
    status: 200,
    body,
    durationMs: Math.round(performance.now() - start),
    request: {
      url: "(mock gateway)",
      method: config.method,
      headers: {},
      body: JSON.stringify(buildFields(config, session, text)),
    },
  };
}
