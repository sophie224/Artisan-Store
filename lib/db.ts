import { Pool, type PoolClient } from "pg";

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  const newPool = new Pool({ connectionString, max: 10 });
  // Without a listener, a dropped idle connection would crash the process.
  newPool.on("error", (error) => console.error("Idle database connection failed", error));
  return newPool;
}

// `next dev` reloads modules on every edit, so the pool lives on globalThis to avoid leaking connections.
const globalForDb = globalThis as unknown as { artisanPool?: Pool };

function getPool() {
  return (globalForDb.artisanPool ??= createPool());
}

/** Connects on first use, so `next build` works without a database. */
export const pool = new Proxy({} as Pool, {
  get(_target, property) {
    const target = getPool();
    const value = Reflect.get(target, property);
    return typeof value === "function" ? value.bind(target) : value;
  },
});

/** Runs `work` in one transaction. Any thrown error rolls everything back. */
export async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    // If the connection itself broke, keep the original error rather than the rollback one.
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
