import type { FormField, FormItem, FormSection } from "./types";

/** Where a field goes: a section, or null for outside sections; before an item, or null for the end. */
export interface DropTarget {
  sectionId: string | null;
  beforeId: string | null;
}

export const itemId = (item: FormItem) => (item.kind === "field" ? item.field.id : item.section.id);

export function allFields(items: FormItem[]): FormField[] {
  return items.flatMap((i) => (i.kind === "field" ? [i.field] : i.section.fields));
}

export function sectionsOf(items: FormItem[]): FormSection[] {
  return items.flatMap((i) => (i.kind === "section" ? [i.section] : []));
}

export function countText(items: FormItem[]) {
  const fields = allFields(items).length;
  const sections = sectionsOf(items).length;
  const fieldText = `${fields} ${fields === 1 ? "field" : "fields"}`;
  return sections
    ? `${sections} ${sections === 1 ? "section" : "sections"} · ${fieldText}`
    : fieldText;
}

function mapSection(items: FormItem[], id: string, change: (s: FormSection) => FormSection) {
  return items.map((i) =>
    i.kind === "section" && i.section.id === id
      ? { kind: "section" as const, section: change(i.section) }
      : i,
  );
}

function insertBefore<T>(list: T[], value: T, beforeId: string | null, idOf: (t: T) => string) {
  const at = beforeId === null ? -1 : list.findIndex((x) => idOf(x) === beforeId);
  return at < 0 ? [...list, value] : [...list.slice(0, at), value, ...list.slice(at)];
}

export function insertField(items: FormItem[], field: FormField, to: DropTarget): FormItem[] {
  if (to.sectionId !== null && sectionsOf(items).some((s) => s.id === to.sectionId))
    return mapSection(items, to.sectionId, (s) => ({
      ...s,
      fields: insertBefore(s.fields, field, to.beforeId, (f) => f.id),
    }));
  return insertBefore(items, { kind: "field", field }, to.beforeId, itemId);
}

export function removeField(items: FormItem[], id: string): FormItem[] {
  return items
    .filter((i) => !(i.kind === "field" && i.field.id === id))
    .map((i) =>
      i.kind === "section"
        ? {
            kind: "section" as const,
            section: { ...i.section, fields: i.section.fields.filter((f) => f.id !== id) },
          }
        : i,
    );
}

export function updateField(items: FormItem[], next: FormField): FormItem[] {
  return items.map((i) =>
    i.kind === "field"
      ? i.field.id === next.id
        ? { kind: "field" as const, field: next }
        : i
      : {
          kind: "section" as const,
          section: {
            ...i.section,
            fields: i.section.fields.map((f) => (f.id === next.id ? next : f)),
          },
        },
  );
}

export function moveField(items: FormItem[], id: string, to: DropTarget): FormItem[] {
  const field = allFields(items).find((f) => f.id === id);
  if (!field || to.beforeId === id) return items;
  return insertField(removeField(items, id), field, to);
}

export function moveSection(items: FormItem[], id: string, beforeId: string | null): FormItem[] {
  const section = items.find((i) => i.kind === "section" && i.section.id === id);
  if (!section || beforeId === id) return items;
  return insertBefore(
    items.filter((i) => i !== section),
    section,
    beforeId,
    itemId,
  );
}

export function renameSection(items: FormItem[], id: string, name: string) {
  return mapSection(items, id, (s) => ({ ...s, name }));
}

export function removeSection(items: FormItem[], id: string) {
  return items.filter((i) => !(i.kind === "section" && i.section.id === id));
}

/** Where a field sits now, so a copy can be placed right after it. */
export function targetAfter(items: FormItem[], id: string): DropTarget {
  const rootAt = items.findIndex((i) => itemId(i) === id);
  if (rootAt >= 0) {
    const next = items[rootAt + 1];
    return { sectionId: null, beforeId: next ? itemId(next) : null };
  }
  const section = sectionsOf(items).find((s) => s.fields.some((f) => f.id === id));
  if (!section) return { sectionId: null, beforeId: null };
  const next = section.fields[section.fields.findIndex((f) => f.id === id) + 1];
  return { sectionId: section.id, beforeId: next?.id ?? null };
}

/**
 * Keyboard reorder, one step up or down. A field next to a section steps into it,
 * and a field at the edge of a section steps out of it.
 */
export function stepItem(items: FormItem[], id: string, step: -1 | 1): FormItem[] {
  const at = items.findIndex((i) => itemId(i) === id);
  if (at >= 0) {
    const item = items[at];
    const neighbour = items[at + step];
    if (!item || !neighbour) return items;
    if (item.kind === "field" && neighbour.kind === "section") {
      const first = neighbour.section.fields[0];
      return moveField(items, id, {
        sectionId: neighbour.section.id,
        beforeId: step === 1 ? (first?.id ?? null) : null,
      });
    }
    const next = [...items];
    next[at] = neighbour;
    next[at + step] = item;
    return next;
  }
  const section = sectionsOf(items).find((s) => s.fields.some((f) => f.id === id));
  if (!section) return items;
  const index = section.fields.findIndex((f) => f.id === id);
  const neighbour = section.fields[index + step];
  if (!neighbour) {
    if (step === -1) return moveField(items, id, { sectionId: null, beforeId: section.id });
    return moveField(items, id, targetAfter(items, section.id));
  }
  if (step === -1) return moveField(items, id, { sectionId: section.id, beforeId: neighbour.id });
  return moveField(items, id, {
    sectionId: section.id,
    beforeId: section.fields[index + 2]?.id ?? null,
  });
}
