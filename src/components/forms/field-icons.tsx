import {
  DateFieldIcon,
  FileFieldIcon,
  HashIcon,
  List,
  LongTextIcon,
  MultiSelectIcon,
  RulerIcon,
  TextFieldIcon,
  TimeFieldIcon,
  YesNoIcon,
} from "@/lib/icons";
import type { FieldType } from "@/lib/forms/types";

const ICONS = {
  short: TextFieldIcon,
  long: LongTextIcon,
  yesno: YesNoIcon,
  single: List,
  multi: MultiSelectIcon,
  number: HashIcon,
  scale: RulerIcon,
  date: DateFieldIcon,
  time: TimeFieldIcon,
  file: FileFieldIcon,
} satisfies Record<FieldType, unknown>;

export function FieldIcon({ type }: { type: FieldType }) {
  const Icon = ICONS[type];
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/20 text-foreground">
      <Icon size={20} />
    </span>
  );
}
