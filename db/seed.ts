import { seedProducts } from "@/db/seed-data";
import { seed } from "@/db/seeder";
import { pool } from "@/lib/db";

async function main() {
  const inserted = await seed(pool, seedProducts);
  console.log(`Added ${inserted} of ${seedProducts.length} products; the rest were already there.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
