import { formatDateWithYear } from "@/lib/date-format";
import type { FormField, FormTemplate, FormVersion } from "@/lib/forms/types";
import { isActive } from "@/lib/forms/versions";
import { PaperPage, PaperSection } from "./Paper";

const WriteLine = ({ label }: { label: string }) => (
  <div>
    <p>{label}</p>
    <div className="paper-line-dark mt-8 border-b" />
  </div>
);

const Blank = ({ label, wide = false }: { label: string; wide?: boolean }) => (
  <span className="inline-block text-xs">
    <span className={`paper-line-dark block h-6 border-b ${wide ? "w-[72px]" : "w-11"}`} />
    {label}
  </span>
);

const Lines = ({ count }: { count: number }) => (
  <div>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="paper-line h-7 border-b" />
    ))}
  </div>
);

const Boxes = ({ options }: { options: string[] }) => (
  <div className="flex flex-wrap gap-x-6 gap-y-2">
    {options.map((o, i) => (
      <span key={i} className="flex items-center gap-2">
        <span className="paper-line-dark size-3.5 rounded-sm border" /> {o}
      </span>
    ))}
  </div>
);

function instruction(f: FormField) {
  if (f.type === "yesno" || f.type === "single") return "Tick one";
  if (f.type === "multi") return "Tick all that apply";
  if (f.type === "scale")
    return `Circle one number.${f.startLabel ? ` ${f.scaleFrom} = ${f.startLabel}` : ""}${f.endLabel ? `, ${f.scaleTo} = ${f.endLabel}` : ""}`;
  if (f.type === "time") return "24-hour clock";
  if (f.type === "file") return "Write the photo or file reference";
  if (f.type === "number") {
    if (f.min && f.max) return `Write a number from ${f.min} to ${f.max}`;
    return "Write a number";
  }
  return f.maxChars ? `Up to ${f.maxChars} characters` : "";
}

function Answer({ field: f }: { field: FormField }) {
  switch (f.type) {
    case "yesno":
      return <Boxes options={["Yes", "No"]} />;
    case "single":
    case "multi":
      return <Boxes options={f.options} />;
    case "number":
      return (
        <div className="flex items-end gap-2">
          <span className="paper-line-dark h-6 w-40 border-b" /> {f.unit}
        </div>
      );
    case "scale":
      return (
        <div className="flex gap-6">
          {Array.from({ length: Math.max(0, f.scaleTo - f.scaleFrom + 1) }, (_, i) => (
            <span key={i}>{f.scaleFrom + i}</span>
          ))}
        </div>
      );
    case "date":
      return (
        <div className="flex gap-2">
          <Blank label="Day" /> / <Blank label="Month" /> / <Blank label="Year" wide />
        </div>
      );
    case "time":
      return (
        <div className="flex gap-2">
          <Blank label="Hours" /> : <Blank label="Minutes" />
        </div>
      );
    default:
      return <Lines count={f.type === "long" ? 3 : 1} />;
  }
}

const Optional = ({ show }: { show: boolean }) =>
  show ? <span className="paper-muted font-normal"> (Optional)</span> : null;

function Question({ field: f, number }: { field: FormField; number: number }) {
  const follow = f.followUp?.field;
  const hint = [f.help, instruction(f)].filter(Boolean).join(" ");
  return (
    <div className="paper-line flex break-inside-avoid gap-2 border-b py-4">
      <span className="paper-accent font-semibold tabular-nums">
        {String(number).padStart(2, "0")}
      </span>
      <div className="flex-1 space-y-2">
        <p className="font-medium">
          {f.label}
          <Optional show={!f.required} />
        </p>
        {hint && <p className="paper-muted text-xs">{hint}</p>}
        <Answer field={f} />
        {follow && (
          <div className="paper-follow space-y-1 border-l-2 pl-3">
            <p className="font-medium">
              If you ticked {f.followUp?.answer}: {follow.label}
              <Optional show={!follow.required} />
            </p>
            <Answer field={follow} />
          </div>
        )}
      </div>
    </div>
  );
}

export function TemplatePaper({ form, version }: { form: FormTemplate; version: FormVersion }) {
  let number = 0;
  const question = (f: FormField) => <Question key={f.id} field={f} number={++number} />;
  const linked = [
    `System type: ${form.systemType}`,
    form.maintenanceType && `Maintenance type: ${form.maintenanceType}`,
    form.systemModel && `System model: ${form.systemModel}`,
  ].filter(Boolean);
  return (
    <PaperPage
      crumbs={[
        { label: "Form Templates", to: "/form-templates" },
        { label: form.name, to: `/form-templates/${form.id}` },
        { label: "Export" },
      ]}
      kind="Form template"
      reference={`${form.name} · v${version.number}`}
    >
      <div>
        <h2 className="text-[22px] font-semibold">{form.name}</h2>
        <p className="paper-muted mt-2">
          Version {version.number} · Status: {isActive(version) ? "Active" : "Inactive"} · Effective
          from {formatDateWithYear(version.start)}
        </p>
        <p className="paper-muted mt-1">{linked.join(" · ")}</p>
      </div>
      <PaperSection title="Job information (write in)">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          {["PM No", "Asset ID", "Location", "Date of the job"].map((l) => (
            <WriteLine key={l} label={l} />
          ))}
        </div>
      </PaperSection>
      <div className="paper-box break-inside-avoid rounded-lg border p-4">
        <p className="font-semibold">How to fill in this form</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Use a black or blue pen and write clearly in capital letters.</li>
          <li>
            Tick one box where it says “Tick one”. Tick every box that applies where it says “Tick
            all that apply”.
          </li>
          <li>Answer every question. Questions marked (Optional) can be left blank.</li>
        </ul>
      </div>
      <PaperSection title="Questions">
        {version.items.map((item) =>
          item.kind === "field" ? (
            question(item.field)
          ) : (
            <div key={item.section.id}>
              <p className="paper-band mt-3 break-after-avoid rounded-md px-3 py-2 font-semibold">
                {item.section.name}
              </p>
              {item.section.fields.map(question)}
            </div>
          ),
        )}
      </PaperSection>
      <PaperSection title="Sign-off">
        <div className="grid break-inside-avoid grid-cols-3 gap-6">
          {["Technician name", "Signature", "Date"].map((l) => (
            <WriteLine key={l} label={l} />
          ))}
        </div>
      </PaperSection>
    </PaperPage>
  );
}
