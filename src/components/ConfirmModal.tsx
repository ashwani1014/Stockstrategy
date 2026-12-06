interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 id="confirm-modal-title" className="font-headline text-headline-md">
            {title}
          </h3>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {message}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-lg font-label cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              danger
                ? 'px-3.5 py-1.5 rounded bg-light-bearish dark:bg-dark-bearish text-white text-label-lg font-label cursor-pointer'
                : 'px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label cursor-pointer'
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
