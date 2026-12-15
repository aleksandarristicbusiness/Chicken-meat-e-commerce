import "server-only";
import { isTestMode } from "@/config/store";
import type { Order } from "@/lib/db";

/**
 * Payment provider abstraction.
 *
 * Serbia: Stripe/PayPal checkout are not available to Serbian merchants.
 * Production card payments go through a local acquirer's hosted 3-D Secure page
 * (e.g. Payten/NestPay via a bank such as Banca Intesa, AllSecure, Monri, ChipCard).
 * Implement `PaymentProvider` for the contracted acquirer and select it via PAYMENT_PROVIDER.
 */
export type StartPaymentResult = { redirectUrl: string; reference: string };

export interface PaymentProvider {
  id: string;
  label: string;
  /** Creates a payment session and returns the hosted payment page URL. */
  start(order: Order): Promise<StartPaymentResult>;
}

/** Test-only gateway that simulates a hosted payment page. Refuses to run in production. */
const mockProvider: PaymentProvider = {
  id: "mock",
  label: "Test platni servis",
  async start(order) {
    if (!isTestMode) throw new Error("Mock payment provider is disabled in production.");
    return { redirectUrl: `/placanje/test/${order.token}`, reference: `MOCK-${order.number}` };
  },
};

/**
 * Stub for a real acquirer — fill in after signing the merchant agreement.
 * Typical NestPay flow: build signed form (clientid, oid, amount, okUrl, failUrl,
 * hashAlgorithm=ver3, hash) → POST to bank 3D page → verify HASH on callback.
 */
const nestpayProvider: PaymentProvider = {
  id: "nestpay",
  label: "Platna kartica",
  async start() {
    throw new Error("NestPay adapter nije konfigurisan (PLACEHOLDER).");
  },
};

const providers: Record<string, PaymentProvider> = {
  mock: mockProvider,
  nestpay: nestpayProvider,
};

export function getPaymentProvider(): PaymentProvider | null {
  const id = process.env.PAYMENT_PROVIDER ?? (isTestMode ? "mock" : "");
  const p = providers[id];
  if (!p) return null;
  if (p.id === "mock" && !isTestMode) return null;
  return p;
}

export function cardPaymentsEnabled() {
  const p = getPaymentProvider();
  return !!p && (p.id === "mock" || process.env.PAYMENT_PROVIDER_READY === "true");
}
