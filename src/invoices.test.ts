import { expect, test } from "bun:test";
import { status, total, sample } from "./invoices";
test("due today stays pending, paid takes precedence", () => {
  const row = { ...sample()[0], due: "2026-12-01", paid: false };
  expect(status(row, "2026-12-01")).toBe("pending");
  expect(status(row, "2026-12-02")).toBe("overdue");
  expect(status({ ...row, paid: true }, "2026-12-02")).toBe("paid");
});
test("totals use integer cents", () => {
  const row = sample()[0];
  expect(
    total([
      { ...row, cents: 10 },
      { ...row, cents: 20 },
    ]),
  ).toBe(30);
  expect(total([])).toBe(0);
});
