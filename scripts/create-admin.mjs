// Run only after applying the admin migration, from a trusted terminal.
// Credentials are read from the environment, never printed or placed in source.
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import pg from "pg";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const connectionString = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === "test@example.com" ||
    !password || password.length < 16 || Buffer.byteLength(password) > 72 || !connectionString) {
  console.error("Set DATABASE_URL (or DATABASE_URL_POOLED), ADMIN_EMAIL (non-demo), ADMIN_PASSWORD (16+ characters, at most 72 UTF-8 bytes).");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString });
try {
  const result = await pool.query(
    'INSERT INTO "User" (id, name, email, "passwordHash", "isAdmin") VALUES ($1, $2, $3, $4, true) ON CONFLICT (email) DO NOTHING RETURNING id',
    [randomUUID(), process.env.ADMIN_NAME?.trim() || "مدیر Molife", email, await hash(password, 12)],
  );
  if (result.rowCount !== 1) {
    console.error("Email already exists. Use a new dedicated admin email; no account was changed.");
    process.exitCode = 1;
  } else console.log("Admin account created. Sign in through /login, then open /admin.");
} catch {
  console.error("Could not create admin. Check the connection and whether the admin migration was applied.");
  process.exitCode = 1;
} finally {
  await pool.end();
}
