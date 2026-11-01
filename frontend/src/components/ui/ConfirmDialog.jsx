import { useEffect, useState } from "react";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

// For risky actions. Pass requireText to make the person type it before confirming.
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
  requireText,
}) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (open) setTyped("");
  }, [open]);

  const blocked = requireText ? typed.trim() !== requireText : false;

  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} size="sm">
      <p className="text-sm text-ink-600">{description}</p>
      {requireText && (
        <div className="mt-4">
          <Input
            label={`Type "${requireText}" to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
          />
        </div>
      )}
      <ModalActions>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading} disabled={blocked}>
          {confirmLabel}
        </Button>
      </ModalActions>
    </Modal>
  );
}
