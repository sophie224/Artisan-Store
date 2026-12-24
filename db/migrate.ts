import { migrate } from "@/db/migrator";
import { pool } from "@/lib/db";

async function main() {
  const applied = await migrate(pool);
  console.log(applied.length > 0 ? `Applied: ${applied.join(", ")}` : "The database is up to date.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
