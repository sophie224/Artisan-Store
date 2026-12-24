const DEFAULT_URL = "postgres://artisan:artisan@localhost:5432/artisan_store_test";

/** The tests empty every table, so they refuse to run on a database that is not named as a test one. */
export function getTestDatabaseUrl() {
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_URL;
  if (!new URL(url).pathname.endsWith("_test")) {
    throw new Error("TEST_DATABASE_URL must point to a database whose name ends in _test.");
  }
  return url;
}
