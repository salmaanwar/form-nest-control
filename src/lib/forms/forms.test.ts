import { describe, expect, it } from "vitest";
import { createField } from "./fields";
import {
  allFields,
  countText,
  insertField,
  itemId,
  moveField,
  moveSection,
  stepItem,
} from "./items";
import { addVersion, deleteLatestVersion, getForms } from "./store";
import type { FormItem } from "./types";
import { errorMessages, validateDraft } from "./validate";
import { currentVersion, isActive, latestVersion, rangeText, versionState } from "./versions";
import { DEFAULT_SETTINGS } from "./fields";

const f = (id: string) => createField("short", { id, label: id });
const items: FormItem[] = [
  { kind: "field", field: f("a") },
  { kind: "section", section: { id: "s", name: "S", fields: [f("b"), f("c")] } },
  { kind: "field", field: f("d") },
];
const shape = (list: FormItem[]) =>
  list
    .map((i) => (i.kind === "field" ? i.field.id : `[${i.section.fields.map((x) => x.id)}]`))
    .join(" ");

describe("form items", () => {
  it("adds at the end of a section or of the form", () => {
    expect(shape(insertField(items, f("x"), { sectionId: "s", beforeId: null }))).toBe(
      "a [b,c,x] d",
    );
    expect(shape(insertField(items, f("x"), { sectionId: null, beforeId: null }))).toBe(
      "a [b,c] d x",
    );
  });
  it("moves fields in and out of sections without losing any", () => {
    const inside = moveField(items, "a", { sectionId: "s", beforeId: "c" });
    expect(shape(inside)).toBe("[b,a,c] d");
    expect(shape(moveField(inside, "b", { sectionId: null, beforeId: null }))).toBe("[a,c] d b");
    expect(allFields(inside)).toHaveLength(4);
  });
  it("ignores a drop on itself", () => {
    expect(moveField(items, "a", { sectionId: null, beforeId: "a" })).toBe(items);
    expect(shape(moveSection(items, "s", "a"))).toBe("[b,c] a d");
  });
  it("steps with the keyboard, through a section and out again", () => {
    let list = items;
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) seen.push(shape((list = stepItem(list, "a", 1))));
    expect(seen).toEqual(["[a,b,c] d", "[b,a,c] d", "[b,c,a] d", "[b,c] a d", "[b,c] d a"]);
    for (let i = 0; i < 5; i++) list = stepItem(list, "a", -1);
    expect(shape(list)).toBe("a [b,c] d");
    expect(list.map(itemId)).toEqual(["a", "s", "d"]);
  });
  it("counts sections and fields", () => {
    expect(countText(items)).toBe("1 section · 4 fields");
    expect(countText([])).toBe("0 fields");
  });
});

describe("versions", () => {
  it("writes the range with one year when both dates share it", () => {
    expect(rangeText("2026-08-20", "2026-12-31")).toBe("20 Aug – 31 Dec, 2026");
    expect(rangeText("2026-11-01", "2027-01-31")).toBe("01 Nov, 2026 – 31 Jan, 2027");
  });
  it("is active only inside the effective dates", () => {
    const v = { number: 1, start: "2026-03-01", end: "2026-10-31", submissions: 0, items: [] };
    expect([
      isActive(v, "2026-02-28"),
      isActive(v, "2026-10-31"),
      isActive(v, "2026-11-01"),
    ]).toEqual([false, true, false]);
  });
  it("ends the old version the day before, and gives the date back on delete", () => {
    const get = () => getForms().find((x) => x.id === "dme-monthly")!;
    addVersion("dme-monthly", "2030-02-01", "", []);
    expect(get().versions[0]?.end).toBe("2030-01-31");
    expect(currentVersion(get(), "2026-12-22").number).toBe(1);
    expect(versionState(get(), latestVersion(get()), "2026-12-22")).toBe("upcoming");
    expect(versionState(get(), get().versions[0]!, "2030-02-01")).toBe("old");
    deleteLatestVersion("dme-monthly");
    expect(get().versions).toHaveLength(1);
    expect(get().versions[0]?.end).toBe("");
  });
});

describe("saving", () => {
  const draft = {
    name: "",
    start: "",
    end: "",
    systemType: "",
    maintenanceType: "",
    systemModel: "",
    settings: DEFAULT_SETTINGS,
    items: [] as FormItem[],
  };
  it("lists what is missing", () => {
    expect(errorMessages(validateDraft(draft))).toEqual([
      "Enter a form name.",
      "Select a start date.",
      "Select a system type.",
      "Add at least one field.",
    ]);
  });
  it("asks for the follow-up answer, type and question", () => {
    const check = (followUp: NonNullable<ReturnType<typeof createField>["followUp"]>) =>
      errorMessages(
        validateDraft({
          ...draft,
          name: "n",
          start: "2026-01-01",
          systemType: "DME",
          items: [{ kind: "field", field: createField("yesno", { label: "q", followUp }) }],
        }),
      );
    expect(check({ answer: "No", field: null })).toHaveLength(1);
    expect(check({ answer: "No", field: createField("long") })).toEqual([
      "The follow-up needs a question.",
    ]);
    expect(check({ answer: "No", field: f("ok") })).toEqual([]);
  });
});
