import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { pool } from "@/lib/db";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

const KEY_LENGTH = 64;

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};

const COLUMNS = `id, name, email, created_at AS "createdAt"`;

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

async function verifyPassword(password: string, passwordHash: string) {
  const [saltHex, keyHex] = passwordHash.split(":");
  if (!saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function findUserById(id: string): Promise<User | null> {
  const { rows } = await pool.query<User>(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createUser(input: { name: string; email: string; password: string }) {
  const { rows } = await pool.query<User>(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING ${COLUMNS}`,
    [input.name.trim(), normalizeEmail(input.email), await hashPassword(input.password)],
  );
  return rows[0]
    ? { ok: true as const, user: rows[0] }
    : { ok: false as const, reason: "email-taken" as const };
}

export async function authenticate(email: string, password: string): Promise<User | null> {
  const { rows } = await pool.query<User & { passwordHash: string }>(
    `SELECT ${COLUMNS}, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [normalizeEmail(email)],
  );
  if (!rows[0]) {
    // Spend the same time as a real check, so response times do not reveal which emails exist.
    await hashPassword(password);
    return null;
  }
  const { passwordHash, ...user } = rows[0];
  return (await verifyPassword(password, passwordHash)) ? user : null;
}
