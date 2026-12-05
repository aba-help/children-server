import crypto from "crypto";

/**
 * Passwords are stored as "scrypt$<salt>$<hash>" (2026-12-05). Older accounts still have the
 * plain text password: it is checked as before and replaced by the hash on the next login.
 */
const PREFIX = "scrypt$";
const KEY_LENGTH = 64;

export const isHashed = (stored: string) => stored.startsWith(PREFIX);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${PREFIX}${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!isHashed(stored)) {
    const a = Buffer.from(password);
    const b = Buffer.from(stored);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}
