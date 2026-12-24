import { afterAll, beforeEach } from "vitest";
import { getTestDatabaseUrl } from "./database-url";

process.env.DATABASE_URL = getTestDatabaseUrl();
const { pool } = await import("@/lib/db");

beforeEach(async () => {
  await pool.query("TRUNCATE order_items, orders, products, users");
});

afterAll(() => pool.end());
