import { expect, it } from "vitest";
import { lateBy, onTime, ratesOf, rightNow } from "./stats";

/* The numbers of the approved Figma design. */
it("shows the same numbers as the design", () => {
  const rows = rightNow();
  expect(Object.values(rows).map((r) => r.length)).toEqual([10, 5, 2, 3, 5, 13]);
  expect(rows["overdue-before"][0]?.job.pm).toBe("PM 2027002562");
  expect(onTime(6)).toEqual({ total: 48, ok: 35, late: 4, missing: 9 });
  expect(ratesOf("2027").map((r) => r.rate)).toEqual([69, 65, 69, 74, 81, 74, 73]);
  expect(ratesOf("2026")).toHaveLength(12);
  expect(lateBy("category", 6)[0]).toEqual({ name: "Environment", late: 3, total: 5 });
  expect(lateBy("sector", 6)).toHaveLength(7);
});
