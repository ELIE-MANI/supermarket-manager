
import { beforeAll } from "vitest";
import "dotenv/config";

const TEST_DATABASE = "supermarket_manager_test";

if (process.env.DB_NAME !== TEST_DATABASE) {
  throw new Error(
    `Unsafe test database configuration. Expected "${TEST_DATABASE}", ` +
    `but received "${process.env.DB_NAME ?? "undefined"}".`
  );
}

beforeAll(() => {
  console.log(`Tests configured for database: ${TEST_DATABASE}`);
});
