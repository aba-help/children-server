import crypto from "crypto";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { findUserByEmail } from "../models/user";
import { JWT_SECRET } from "../config/jwt";
import { verifyPassword } from "../passwords";
import { query } from "../db";
import { logAuth } from "../auth-log";
import { isSuperAdminEmail } from "./serialize-user";
import { mailKeySet, sendMail } from "../mail";

/**
 * Sign-in to the admin page (client, 2026-12-05): e-mail + password, then a 6-digit code sent to
 * the super admin's e-mail. The token it gives ("adm") is the only one the admin API accepts;
 * the app's own token (POST /login) is not. Until a mail API key is set the code step is skipped.
 */
const CODE_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const ADMIN_TOKEN_TTL = "12h";

const hashCode = (code: string) => crypto.createHash("sha256").update(code).digest("hex");

const adminToken = (user: { id: string; email: string }) =>
  jwt.sign({ userId: user.id, email: user.email, adm: true }, JWT_SECRET, { expiresIn: ADMIN_TOKEN_TTL });

export async function adminLogin(req: Request, res: Response) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password)
    return res.status(400).json({ message: "Email + password required" });

  try {
    const user = await findUserByEmail(email.trim());
    const ok = Boolean(user && verifyPassword(password, user.password));
    const superAdmin = Boolean(user && isSuperAdminEmail(user.email));
    await logAuth(req, "admin_login", email, ok && superAdmin, user?.id, superAdmin);
    if (!user || !ok) return res.status(401).json({ message: "Invalid credentials" });
    if (!superAdmin) return res.status(403).json({ message: "Admins only" });

    if (!mailKeySet()) {
      return res.json({ codeRequired: false, token: adminToken(user), email: user.email });
    }

    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    await query(
      `INSERT INTO admin_codes (email, code_hash, expires_at, attempts)
       VALUES ($1, $2, now() + interval '${CODE_TTL_MINUTES} minutes', 0)
       ON CONFLICT (email) DO UPDATE SET code_hash = $2, expires_at = EXCLUDED.expires_at, attempts = 0`,
      [user.email, hashCode(code)]
    );
    await sendMail({
      to: [user.email],
      subject: `АВАша: код входа в админку ${code}`,
      text:
        `Код для входа в админку АВАши: ${code}\n\n` +
        `Код действует ${CODE_TTL_MINUTES} минут. Если вы не входили в админку, смените пароль.`,
    });
    res.json({ codeRequired: true, email: user.email });
  } catch (error) {
    console.error("Failed admin login", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function adminVerifyCode(req: Request, res: Response) {
  const { email, code } = req.body ?? {};
  if (typeof email !== "string" || typeof code !== "string" || !email || !code)
    return res.status(400).json({ message: "Email + code required" });

  try {
    const result = await query<{ code_hash: string; expired: boolean; attempts: number }>(
      `SELECT code_hash, expires_at < now() AS expired, attempts FROM admin_codes WHERE email = $1`,
      [email.trim()]
    );
    const row = result.rows[0];
    const user = await findUserByEmail(email.trim());
    if (!row || row.expired || row.attempts >= MAX_ATTEMPTS || !user || !isSuperAdminEmail(user.email)) {
      await logAuth(req, "admin_code", email, false, user?.id, Boolean(user && isSuperAdminEmail(user.email)));
      return res.status(401).json({ message: "Code expired, sign in again" });
    }
    const a = Buffer.from(hashCode(code.trim()));
    const b = Buffer.from(row.code_hash);
    if (!crypto.timingSafeEqual(a, b)) {
      await query(`UPDATE admin_codes SET attempts = attempts + 1 WHERE email = $1`, [user.email]);
      await logAuth(req, "admin_code", email, false, user.id, true);
      return res.status(401).json({ message: "Wrong code" });
    }
    await query(`DELETE FROM admin_codes WHERE email = $1`, [user.email]);
    await logAuth(req, "admin_code", user.email, true, user.id, true);
    res.json({ token: adminToken(user), email: user.email });
  } catch (error) {
    console.error("Failed admin code check", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
