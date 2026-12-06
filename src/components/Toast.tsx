interface ToastProps {
  message: string | null;
}

export default function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-4 py-2.5 rounded-lg text-body-sm font-medium shadow-sm">
      <span className="material-symbols-outlined text-[16px] text-light-bullish dark:text-dark-bullish" aria-hidden="true">
        check_circle
      </span>
      <span>{message}</span>
    </div>
  );
}
