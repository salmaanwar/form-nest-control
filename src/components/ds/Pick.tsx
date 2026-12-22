import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** One-line dropdown: a value, its options and a placeholder. */
export function Pick({
  id,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  searchable = false,
  label,
  className,
  ...aria
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (string | { value: string; label: string })[];
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  /** Name for screen readers when there is no visible label. */
  label?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const list = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const shown = list.find((o) => o.value === value)?.label ?? value;
  return (
    <Select
      key={value ? "set" : "empty"}
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      searchable={searchable}
      {...(shown ? { displayValue: shown } : {})}
    >
      <SelectTrigger
        {...(id ? { id } : {})}
        {...(label ? { "aria-label": label } : {})}
        {...(className ? { className } : {})}
        {...aria}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {list.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
