interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 gap-2">
      <div className="w-10 h-10 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h3 className="font-headline text-headline-md">{title}</h3>
      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
