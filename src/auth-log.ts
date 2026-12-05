import { Request } from "express";
import { query } from "./db";

/**
 * Sign-in log (client, 2026-12-05): every login and registration, successful or not, with the
 * IP and the device (User-Agent). No passwords. The super admin sees it on the admin page.
 */
// admin_login: e-mail + password on the admin page; admin_code: the code from the e-mail
export type AuthEvent = "login" | "register" | "admin_login" | "admin_code";

const clientIp = (req: Request) =>
  String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || req.socket.remoteAddress || "";

export async function logAuth(
  req: Request,
  event: AuthEvent,
  email: string,
  success: boolean,
  userId?: string | null,
  isSuperAdmin = false
): Promise<void> {
  try {
    await query(
      `INSERT INTO auth_log (event, user_id, email, success, is_super_admin, ip, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        event,
        userId ?? null,
        String(email ?? "").slice(0, 200),
        success,
        isSuperAdmin,
        clientIp(req).slice(0, 64),
        String(req.headers["user-agent"] ?? "").slice(0, 300),
      ]
    );
  } catch (error) {
    // the log must never break a login
    console.error("Failed to write auth log", error);
  }
}

export type AuthLogRow = {
  id: number;
  event: AuthEvent;
  email: string;
  success: boolean;
  is_super_admin: boolean;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

/** The latest entries, newest first. */
export async function listAuthLog(limit = 300): Promise<AuthLogRow[]> {
  const result = await query<AuthLogRow>(
    `SELECT id, event, email, success, is_super_admin, ip, user_agent, created_at
       FROM auth_log ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return result.rows;
}
