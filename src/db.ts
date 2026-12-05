import { Pool, PoolConfig, QueryResult, QueryResultRow } from "pg";
import { SECTIONS } from "./sections";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
	throw new Error(
		"DATABASE_URL env variable is required to connect to Postgres"
	);
}

const poolConfig: PoolConfig = {
	connectionString,
};

if (
	connectionString.includes("render.com") ||
	connectionString.includes("railway.app") ||
	connectionString.includes("neon.tech") ||
	connectionString.includes("supabase.com")
) {
	poolConfig.ssl = {
		rejectUnauthorized: false,
	};
}

if (process.env.DB_SSL === "true") {
	poolConfig.ssl = {
		rejectUnauthorized: false,
	};
}

export const db = new Pool(poolConfig);

db.on("connect", () => {
	console.log("✅ Connected to Postgres");
});

db.on("error", (err) => {
	console.error("❌ Unexpected DB error:", err);
	process.exit(1);
});

export async function initDb() {
	await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      user_name TEXT,
      avatar TEXT,
      open_categories INT4[] DEFAULT '{}',
      purchased_stages INT4[] DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

	// per-section access (src/sections.ts). A new column is added with DEFAULT true, so the users
	// that exist at that moment keep everything they had (until then every signed-in user saw
	// all sections); then the default becomes false, so new users start with nothing open.
	// Sections added later (closedForExisting) start closed for everybody.
	for (const section of SECTIONS) {
		const { column } = section;
		const openForExisting = !("closedForExisting" in section && section.closedForExisting);
		await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${column} BOOLEAN NOT NULL DEFAULT ${openForExisting}`);
		await db.query(`ALTER TABLE users ALTER COLUMN ${column} SET DEFAULT false`);
	}
	// parts opened on their own (Макатоп categories, Медиатека albums; src/sections.ts PARTS)
	await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS access_parts TEXT[] NOT NULL DEFAULT '{}'`);

	console.log("✅ users table ensured");

	// «ПОЛУЧИТЬ ДОСТУП» requests (src/routes/access-request.ts): not users, a separate table
	await db.query(`
    CREATE TABLE IF NOT EXISTS access_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      section TEXT NOT NULL,
      lang TEXT NOT NULL,
      ip TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      mail_error TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

	await db.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id UUID PRIMARY KEY,
      order_id TEXT UNIQUE NOT NULL,
      user_id UUID REFERENCES users(id),
      amount DECIMAL(10,2) NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BYN',
      description TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      course_id INT4,
      stage_id INT4,
      wsb_seed TEXT,
      wsb_test TEXT,
      wsb_signature TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

	console.log("✅ payments table ensured");

	// sign-in log (src/auth-log.ts)
	await db.query(`
    CREATE TABLE IF NOT EXISTS auth_log (
      id BIGSERIAL PRIMARY KEY,
      event TEXT NOT NULL,
      user_id UUID,
      email TEXT NOT NULL,
      success BOOLEAN NOT NULL,
      is_super_admin BOOLEAN NOT NULL DEFAULT false,
      ip TEXT,
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
	await db.query(`CREATE INDEX IF NOT EXISTS auth_log_created_at ON auth_log (created_at DESC)`);
	// one-time codes for the super admin sign-in to the admin page (src/routes/admin-login.ts)
	await db.query(`
    CREATE TABLE IF NOT EXISTS admin_codes (
      email TEXT PRIMARY KEY,
      code_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      attempts INT NOT NULL DEFAULT 0
    )
  `);
}

export async function query<T extends QueryResultRow = QueryResultRow>(
	text: string,
	params?: any[]
): Promise<QueryResult<T>> {
	return db.query<T>(text, params);
}
