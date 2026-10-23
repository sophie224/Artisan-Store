import "server-only";
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const KEY_LENGTH = 64;

type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

export type User = Omit<StoredUser, "passwordHash">;

let writeQueue: Promise<unknown> = Promise.resolve();

async function readUsers(): Promise<StoredUser[]> {
  try {
    return JSON.parse(await readFile(USERS_FILE, "utf8")) as StoredUser[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeUsers(users: StoredUser[]) {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${USERS_FILE}.${randomUUID()}.tmp`;
  await writeFile(tempFile, JSON.stringify(users, null, 2), "utf8");
  await rename(tempFile, USERS_FILE);
}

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

function toPublicUser(user: StoredUser): User {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function findUserById(id: string): Promise<User | null> {
  const user = (await readUsers()).find((u) => u.id === id);
  return user ? toPublicUser(user) : null;
}

export async function createUser(input: { name: string; email: string; password: string }) {
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  const result = writeQueue.then(async () => {
    const users = await readUsers();
    if (users.some((u) => u.email === email)) {
      return { ok: false as const, reason: "email-taken" as const };
    }
    const user: StoredUser = {
      id: randomUUID(),
      name: input.name.trim(),
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    await writeUsers([...users, user]);
    return { ok: true as const, user: toPublicUser(user) };
  });

  writeQueue = result.catch(() => undefined);
  return result;
}

export async function authenticate(email: string, password: string): Promise<User | null> {
  const user = (await readUsers()).find((u) => u.email === normalizeEmail(email));
  if (!user) {
    await hashPassword(password);
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? toPublicUser(user) : null;
}
