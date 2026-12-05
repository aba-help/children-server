import { Request, Response } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { User } from "../types";
import { findUserByEmail, findUserById, insertUser } from "../models/user";
import { serializeUser } from "./serialize-user";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt";
import { hashPassword } from "../passwords";
import { logAuth } from "../auth-log";

export async function register(req: Request, res: Response) {
	const { email, password, userName } = req.body;

	if (!email || !password) {
		return res.status(400).json({ message: "Email + password required" });
	}

	try {
		const existing = await findUserByEmail(email);
		if (existing) {
			return res.status(409).json({ message: "User exists" });
		}

		const now = new Date().toISOString();

		const user: Omit<User, "section_access" | "part_access"> = {
			id: crypto.randomUUID(),
			email,
			password: hashPassword(password),
			user_name: userName || "John Doe",
			avatar: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
			open_categories: [],
			purchased_stages: [],
			created_at: now,
		};

		await insertUser(user);
		await logAuth(req, "register", email, true, user.id);
		// read back: the section access columns come from their defaults (nothing open)
		const created = (await findUserById(user.id)) as User;

		// Generate JWT token
		const token = jwt.sign(
			{ userId: user.id, email: user.email },
			JWT_SECRET,
			{ expiresIn: JWT_EXPIRES_IN }
		);

		res.json({
			message: "Registered",
			token,
			user: serializeUser(created),
		});
	} catch (error) {
		console.error("Failed to register user", error);
		res.status(500).json({
			message: "Internal server error",
			error: String(error),
		});
	}
}
