// Admin sign-in. The cookie holds an expiry time plus a signature that only the
// server can produce, so it cannot be written by hand.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "gg_admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8;

// Built from values the hosting already has, so there is no extra secret to set up.
// Changing ADMIN_PASSWORD signs everyone out. If either value is missing, nobody gets in.
function signingKey() {
   const password = process.env.ADMIN_PASSWORD;
   const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
   if (!password || !secret) return null;

   return createHmac("sha256", secret).update(`admin-session:${password}`).digest();
}

const sign = (expires: string, key: Buffer) => createHmac("sha256", key).update(expires).digest("base64url");

// Compares without leaking, through timing, how much of the value matched.
function safeEqual(a: string, b: string) {
   const digest = (value: string) => createHash("sha256").update(value).digest();
   return timingSafeEqual(digest(a), digest(b));
}

export function isAdminPassword(password: unknown) {
   const expected = process.env.ADMIN_PASSWORD;
   return !!expected && typeof password === "string" && safeEqual(password, expected);
}

export function createAdminSession() {
   const key = signingKey();
   if (!key) return null;

   const expires = String(Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS);
   return `${expires}.${sign(expires, key)}`;
}

export function isValidAdminSession(token: string | undefined) {
   const key = signingKey();
   if (!key || !token) return false;

   const [expires, signature, ...rest] = token.split(".");
   if (!expires || !signature || rest.length > 0) return false;

   return safeEqual(signature, sign(expires, key)) && Number(expires) > Date.now() / 1000;
}
