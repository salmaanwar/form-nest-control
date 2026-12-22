import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { CollapseAllToggle } from "@/components/CollapseAllToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  copyField,
  createField,
  FIELD_TYPE_GROUPS,
  FIELD_TYPE_NAMES,
  newId,
} from "@/lib/forms/fields";
import {
  allFields,
  countText,
  insertField,
  itemId,
  moveField,
  moveSection,
  removeField,
  removeSection,
  renameSection,
  sectionsOf,
  stepItem,
  targetAfter,
  updateField,
  type DropTarget,
} from "@/lib/forms/items";
import type { FieldType, FormField, FormItem, FormSection } from "@/lib/forms/types";
import {
  Check,
  ChevronDown,
  ChevronUp,
  EditAction,
  GripVertical,
  Plus,
  Trash2,
  X,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { FieldCard, IconPill } from "./FieldCard";
import { FieldIcon } from "./field-icons";

type Drag =
  | { kind: "type"; type: FieldType }
  | { kind: "field"; id: string }
  | { kind: "section"; id: string };

const END: DropTarget = { sectionId: null, beforeId: null };

export function FieldsEditor({
  items,
  onChange,
  errors,
  readOnly = false,
}: {
  items: FormItem[];
  onChange: (items: FormItem[]) => void;
  errors: Record<string, string>;
  /** Reorder only. */
  readOnly?: boolean;
}) {
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [closedSections, setClosedSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [naming, setNaming] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState<FormSection | null>(null);
  const [over, setOver] = useState<DropTarget | null>(null);
  const [spoken, setSpoken] = useState("");
  const drag = useRef<Drag | null>(null);

  const fields = allFields(items);
  const active = sectionsOf(items).some((s) => s.id === activeSection) ? activeSection : null;

  function add(type: FieldType, to: DropTarget) {
    const field = createField(type);
    onChange(insertField(items, field, to));
    setOpenIds([field.id]);
    if (to.sectionId) setClosedSections((c) => c.filter((id) => id !== to.sectionId));
    setSpoken(`${FIELD_TYPE_NAMES[type]} added`);
  }

  function drop(to: DropTarget) {
    const d = drag.current;
    drag.current = null;
    setOver(null);
    if (!d) return;
    if (d.kind === "type") add(d.type, to);
    else if (d.kind === "field") onChange(moveField(items, d.id, to));
    else onChange(moveSection(items, d.id, to.sectionId ?? to.beforeId));
  }

  /** Drop handlers for one place. `after` is used when the pointer is in the lower half. */
  const dropZone = (before: DropTarget, after: DropTarget = before) => {
    const pick = (e: DragEvent<HTMLElement>) => {
      const box = e.currentTarget.getBoundingClientRect();
      return e.clientY > box.top + box.height / 2 ? after : before;
    };
    return {
      onDragOver: (e: DragEvent<HTMLElement>) => {
        // A section can't go inside another one: let the section itself handle it.
        if (!drag.current || (drag.current.kind === "section" && before.sectionId)) return;
        e.preventDefault();
        e.stopPropagation();
        const to = pick(e);
        if (over?.sectionId !== to.sectionId || over.beforeId !== to.beforeId) setOver(to);
      },
      onDrop: (e: DragEvent<HTMLElement>) => {
        if (!drag.current || (drag.current.kind === "section" && before.sectionId)) return;
        e.preventDefault();
        e.stopPropagation();
        drop(pick(e));
      },
    };
  };

  const isOver = (sectionId: string | null, beforeId: string | null) =>
    over !== null && over.sectionId === sectionId && over.beforeId === beforeId;
  const line = (show: boolean) =>
    show ? <div aria-hidden className="h-0.5 rounded-full bg-primary" /> : null;

  const grip = (d: Drag & { id: string }, name: string) => (
    <button
      type="button"
      draggable
      aria-label={`Move ${name}. Drag, or press the up and down arrow keys.`}
      onDragStart={(e) => {
        drag.current = d;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", name);
        const card = e.currentTarget.closest("[data-card]");
        if (card) e.dataTransfer.setDragImage(card, 16, 16);
      }}
      onDragEnd={() => {
        drag.current = null;
        setOver(null);
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        onChange(stepItem(items, d.id, e.key === "ArrowUp" ? -1 : 1));
        setSpoken(`${name} moved ${e.key === "ArrowUp" ? "up" : "down"}`);
        // The card may land in another list, so take the focus back to its handle.
        requestAnimationFrame(() => document.getElementById(`grip-${d.id}`)?.focus());
      }}
      id={`grip-${d.id}`}
      className="grid size-6 shrink-0 cursor-grab place-items-center text-subtitle active:cursor-grabbing"
    >
      <GripVertical size={18} />
    </button>
  );

  const card = (f: FormField, sectionId: string | null, nextId: string | null): ReactNode => (
    <div
      key={f.id}
      data-card
      className="space-y-2"
      {...dropZone({ sectionId, beforeId: f.id }, { sectionId, beforeId: nextId })}
    >
      {line(isOver(sectionId, f.id))}
      <FieldCard
        field={f}
        grip={grip({ kind: "field", id: f.id }, f.label.trim() || "Untitled field")}
        open={openIds.includes(f.id)}
        onToggle={() =>
          setOpenIds((o) => (o.includes(f.id) ? o.filter((x) => x !== f.id) : [...o, f.id]))
        }
        onChange={(next) => onChange(updateField(items, next))}
        onCopy={() => {
          const copy = copyField(f);
          onChange(insertField(items, copy, targetAfter(items, f.id)));
          setOpenIds([copy.id]);
          setSpoken("Field copied");
        }}
        onDelete={() => {
          onChange(removeField(items, f.id));
          setSpoken("Field deleted");
        }}
        error={errors[f.id]}
        readOnly={readOnly}
        inSection={sectionId !== null}
      />
    </div>
  );

  function saveName() {
    if (!naming?.name.trim()) return;
    onChange(renameSection(items, naming.id, naming.name.trim()));
    setNaming(null);
  }

  function cancelName(section: FormSection) {
    if (!section.name) onChange(removeSection(items, section.id));
    setNaming(null);
  }

  const sectionCard = (s: FormSection, nextId: string | null) => {
    const closed = closedSections.includes(s.id);
    const isNaming = naming?.id === s.id;
    const error = errors[s.id];
    return (
      <div key={s.id} data-card className="space-y-2">
        <div {...dropZone({ sectionId: null, beforeId: s.id })}>
          {line(isOver(null, s.id))}
          <div
            className={cn(
              "rounded-xl border border-border bg-card",
              active === s.id && "border-primary",
              error && "border-danger-text",
            )}
          >
            <div className="flex min-h-12 items-center gap-2 px-3 py-2">
              {grip({ kind: "section", id: s.id }, s.name || "New section")}
              {isNaming ? (
                <form
                  className="flex flex-1 items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveName();
                  }}
                >
                  <Input
                    autoFocus
                    aria-label="Section name"
                    placeholder="Enter a section name..."
                    value={naming.name}
                    onChange={(e) => setNaming({ id: s.id, name: e.target.value })}
                    onKeyDown={(e) => e.key === "Escape" && cancelName(s)}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Save the name"
                    title="Save"
                    disabled={!naming.name.trim()}
                  >
                    <Check />
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label="Cancel section name"
                    title="Cancel"
                    onClick={() => cancelName(s)}
                  >
                    <X />
                  </Button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    aria-pressed={active === s.id}
                    disabled={readOnly}
                    title={readOnly ? undefined : "New fields go into the selected section"}
                    onClick={() => setActiveSection(active === s.id ? null : s.id)}
                    className="min-w-0 flex-1 truncate text-left text-sm font-medium"
                  >
                    {s.name || "Untitled section"}
                  </button>
                  {!readOnly && (
                    <>
                      <IconPill
                        label="Rename section"
                        onClick={() => setNaming({ id: s.id, name: s.name })}
                      >
                        <EditAction size={16} />
                      </IconPill>
                      <IconPill label="Delete section" danger onClick={() => setDeleting(s)}>
                        <Trash2 size={16} />
                      </IconPill>
                    </>
                  )}
                </>
              )}
              <button
                type="button"
                aria-expanded={!closed}
                aria-label={`${closed ? "Expand" : "Collapse"} ${s.name || "section"}`}
                onClick={() =>
                  setClosedSections((c) => (closed ? c.filter((x) => x !== s.id) : [...c, s.id]))
                }
                className="grid size-8 shrink-0 place-items-center"
              >
                {closed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
              </button>
            </div>
            {error && (
              <p role="alert" className="px-4 pb-2 text-xs text-danger-text">
                {error}
              </p>
            )}
            {!closed && (
              <div
                className="space-y-2 px-3 pb-3"
                {...dropZone({ sectionId: s.id, beforeId: null })}
              >
                {s.fields.map((f, i) => card(f, s.id, s.fields[i + 1]?.id ?? null))}
                {line(isOver(s.id, null))}
                {!s.fields.length && (
                  <p className="rounded-lg border border-dashed border-muted-foreground/60 p-4 text-center text-sm text-subtitle">
                    Drag a field here, or select this section and click a field type.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        {/* A thin strip under the section, so a field can be dropped right after it. */}
        {nextId !== null && (
          <div className="-my-2 h-2" {...dropZone({ sectionId: null, beforeId: nextId })} />
        )}
      </div>
    );
  };

  const anyOpen =
    openIds.some((id) => fields.some((f) => f.id === id)) ||
    sectionsOf(items).some((s) => !closedSections.includes(s.id));

  const list = (
    <div className="min-w-0 space-y-2">
      <div className="flex min-h-7 items-center gap-2">
        <h2 className="text-base font-medium">Form fields</h2>
        <Badge>{countText(items)}</Badge>
        <span className="flex-1" />
        <CollapseAllToggle
          anyExpanded={anyOpen}
          disabled={!items.length}
          onCollapseAll={() => {
            setOpenIds([]);
            setClosedSections(sectionsOf(items).map((s) => s.id));
          }}
          onExpandAll={() => {
            setOpenIds(readOnly ? [] : fields.map((f) => f.id));
            setClosedSections([]);
          }}
        />
      </div>
      {items.map((item, i) => {
        const next = items[i + 1];
        const nextId = next ? itemId(next) : null;
        return item.kind === "field"
          ? card(item.field, null, nextId)
          : sectionCard(item.section, nextId);
      })}
      {readOnly ? (
        <div className="min-h-4" {...dropZone(END)}>
          {line(isOver(null, null))}
        </div>
      ) : (
        <>
          <div
            {...dropZone(END)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border border-dashed border-muted-foreground/60 bg-card px-4 text-center text-sm",
              items.length ? "py-4" : "py-9",
              isOver(null, null) && "border-primary bg-primary/10",
            )}
          >
            <Plus size={24} aria-hidden />
            <p className="font-medium">{items.length ? "Add a field" : "Add the first field"}</p>
            <p className="text-subtitle">Drag a field type here, or click one in the list.</p>
          </div>
          <Button
            variant="outline"
            className="w-full"
            disabled={naming !== null}
            onClick={() => {
              const id = newId("section");
              onChange([...items, { kind: "section", section: { id, name: "", fields: [] } }]);
              setNaming({ id, name: "" });
              setActiveSection(id);
            }}
          >
            <Plus /> Add section
          </Button>
        </>
      )}
      <p aria-live="polite" className="sr-only">
        {spoken}
      </p>
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={() => setDeleting(null)}
          tone="danger"
          title={`Delete “${deleting.name}”?`}
          description={
            deleting.fields.length
              ? `Its ${deleting.fields.length === 1 ? "question" : `${deleting.fields.length} questions`} will be deleted with it. To keep them, move them out of this section first. This can’t be undone.`
              : "It has no questions. This can’t be undone."
          }
          cancelLabel="Keep section"
          confirmLabel={deleting.fields.length ? "Delete section and questions" : "Delete section"}
          onConfirm={() => {
            onChange(removeSection(items, deleting.id));
            setDeleting(null);
          }}
        />
      )}
    </div>
  );

  if (readOnly) return list;
  return (
    <div className="grid items-start gap-4 md:grid-cols-[minmax(200px,264px)_minmax(0,1fr)]">
      <aside className="rounded-xl border border-border bg-card md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:overflow-y-auto">
        <h2 className="border-b border-border px-4 py-3 text-base font-medium">Field types</h2>
        <div className="space-y-3 p-4">
          {FIELD_TYPE_GROUPS.map((g) => (
            <div key={g.label} className="space-y-2">
              <h3 className="text-xs text-subtitle">{g.label}</h3>
              {g.types.map(({ type, description }) => (
                <button
                  key={type}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    drag.current = { kind: "type", type };
                    e.dataTransfer.effectAllowed = "copyMove";
                    e.dataTransfer.setData("text/plain", FIELD_TYPE_NAMES[type]);
                  }}
                  onDragEnd={() => {
                    drag.current = null;
                    setOver(null);
                  }}
                  onClick={() => add(type, { sectionId: active, beforeId: null })}
                  className="flex w-full cursor-grab items-center gap-2 rounded-lg border border-border p-2 text-left hover:border-primary"
                >
                  <FieldIcon type={type} />
                  <span>
                    <span className="block text-sm font-medium">{FIELD_TYPE_NAMES[type]}</span>
                    <span className="block text-xs text-subtitle">{description}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
          <p className="text-xs text-subtitle">Click a type, or drag it into the form.</p>
        </div>
      </aside>
      {list}
    </div>
  );
}
