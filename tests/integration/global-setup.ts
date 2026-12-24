import { Client, Pool } from "pg";
import { migrate } from "@/db/migrator";
import { getTestDatabaseUrl } from "./database-url";

export default async function setup() {
  const url = getTestDatabaseUrl();
  const adminUrl = new URL(url);
  const database = adminUrl.pathname.slice(1);
  adminUrl.pathname = "/postgres";

  const admin = new Client({ connectionString: adminUrl.href });
  await admin.connect();
  const { rowCount } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
  if (!rowCount) await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(database)}`);
  await admin.end();

  const pool = new Pool({ connectionString: url });
  await migrate(pool);
  await pool.end();
}
