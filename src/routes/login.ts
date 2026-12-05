import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { findUserByEmail } from "../models/user";
import { serializeUser } from "./serialize-user";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt";
import { hashPassword, isHashed, verifyPassword } from "../passwords";
import { query } from "../db";
import { logAuth } from "../auth-log";
import { isSuperAdminEmail } from "./serialize-user";

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email + password required" });

  try {
    const user = await findUserByEmail(email);
    if (!user || typeof password !== "string" || !verifyPassword(password, user.password)) {
      await logAuth(req, "login", email, false, user?.id, user ? isSuperAdminEmail(user.email) : false);
      return res.status(401).json({ message: "Invalid credentials" });
    }
    // an old plain text password is replaced by its hash (src/passwords.ts)
    if (!isHashed(user.password)) {
      await query("UPDATE users SET password = $1 WHERE id = $2", [hashPassword(password), user.id]);
    }
    await logAuth(req, "login", user.email, true, user.id, isSuperAdminEmail(user.email));

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      message: "Login OK",
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    console.error("Failed to login user", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
