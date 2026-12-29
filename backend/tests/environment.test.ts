
import { describe, it, expect } from "vitest";

describe("Testing environment", () => {
  it("should run Vitest successfully", () => {
    expect(1 + 1).toBe(2);
  });

  it("should use the dedicated test database", () => {
    expect(process.env.DB_NAME).toBe(
      "supermarket_manager_test"
    );
  });

  it("should never use the real supermarket database", () => {
    expect(process.env.DB_NAME).not.toBe(
      "supermarket_manager"
    );
  });
});
