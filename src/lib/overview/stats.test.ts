import { expect, it } from "vitest";
import { FORMS } from "./data";
import { lateBy, onTime, ratesOf, rightNow } from "./stats";

/* The numbers of the approved Figma design. */
it("shows the same numbers as the design", () => {
  const rows = rightNow(FORMS);
  expect(Object.values(rows).map((r) => r.length)).toEqual([10, 5, 2, 3, 5, 13]);
  expect(rows["overdue-before"][0]?.job.pm).toBe("PM 2027002562");
  expect(onTime(6, FORMS)).toEqual({ total: 48, ok: 35, late: 4, missing: 9 });
  expect(lateBy("category", 6, FORMS)[0]).toEqual({ name: "Environment", late: 3, total: 5 });
  expect(lateBy("sector", 6, FORMS)).toHaveLength(7);
});

it("lists January to December, without a rate for months still to come", () => {
  const rates = ratesOf("2027", FORMS);
  expect(rates.map((r) => r.rate)).toEqual([69, 65, 69, 74, 81, 74, 73, ...Array(5).fill(null)]);
  expect(rates[4]).toMatchObject({ month: "May", ok: 69, total: 85 });
  expect(ratesOf("2026", FORMS).every((r) => r.rate !== null)).toBe(true);
});

it("is zero everywhere when there are no forms", () => {
  expect(Object.values(rightNow([])).flat()).toEqual([]);
  expect(onTime(6, [])).toEqual({ total: 0, ok: 0, late: 0, missing: 0 });
  expect(lateBy("sector", 6, [])).toEqual([]);
  expect(["2027", "2026"].flatMap((y) => ratesOf(y, [])).every((r) => r.rate === null)).toBe(true);
});
