import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { isTestMode } from "@/config/store";

const COOKIE = "fc_admin";
const MAX_AGE_S = 60 * 60 * 12;

/**
 * Admin credentials come from env. In test mode a default password ("admin")
 * is allowed for local demos; in production — and on any public Cloudflare deployment,
 * even in test mode — ADMIN_PASSWORD and ADMIN_SECRET are required.
 */
function allowDefaults() {
  return isTestMode && process.env.DEPLOY_TARGET !== "cloudflare";
}
function adminPassword(): string | null {
  return process.env.ADMIN_PASSWORD ?? (allowDefaults() ? "admin" : null);
}
function secret(): string | null {
  return process.env.ADMIN_SECRET ?? (allowDefaults() ? "test-mode-secret-change-me" : null);
}

/** True when the login form may hint at the default test password. */
export function defaultAdminLoginEnabled() {
  return !process.env.ADMIN_PASSWORD && allowDefaults();
}

function sign(payload: string, key: string) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string): boolean {
  const pw = adminPassword();
  return !!pw && safeEqual(input, pw);
}

export async function createSession() {
  const key = secret();
  if (!key) throw new Error("ADMIN_SECRET nije podešen.");
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_S;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, key)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && (!isTestMode || process.env.DEPLOY_TARGET === "cloudflare"),
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const key = secret();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!key || !value) return false;
  const [role, exp, sig] = value.split(".");
  if (role !== "admin" || !exp || !sig) return false;
  await connection();
  if (Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(`${role}.${exp}`, key));
}
