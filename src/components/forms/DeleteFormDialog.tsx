import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { FormTemplate } from "@/lib/forms/types";
import { submittedText, totalSubmissions } from "@/lib/forms/versions";

/** Danger popup, or a warning when the form already has submitted forms. */
export function DeleteFormDialog({
  form,
  onClose,
  onConfirm,
}: {
  form: FormTemplate;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const submitted = totalSubmissions(form);
  const link = [form.systemType, form.maintenanceType].filter(Boolean).join(" · ");
  if (submitted > 0)
    return (
      <ConfirmDialog
        open
        onOpenChange={onClose}
        tone="warning"
        title="Can’t delete this form"
        description={`“${form.name}” has ${submittedText(submitted)}. A form can’t be deleted while it has submitted forms.`}
        hideActions
      />
    );
  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      tone="danger"
      title={`Delete “${form.name}”?`}
      description={`It has no submitted forms. It is removed from the library and unlinked from ${link}. This can’t be undone.`}
      cancelLabel="Keep it"
      confirmLabel="Delete form"
      onConfirm={onConfirm}
    />
  );
}
