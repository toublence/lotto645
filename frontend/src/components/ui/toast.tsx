import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { cn } from "../../utils/cn";

export interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone?: "info" | "success" | "error";
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const value = useMemo(
    () => ({
      pushToast: (toast: Omit<ToastItem, "id">) => {
        setToasts((current) => {
          const next = [
            ...current.slice(Math.max(0, current.length - 3)),
            { ...toast, id: Date.now() + Math.random() }
          ];
          return next;
        });
      }
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-3 px-4">
        {toasts.map((toast) => (
          <ToastItemView
            key={toast.id}
            toast={toast}
            onDismiss={() =>
              setToasts((current) => current.filter((item) => item.id !== toast.id))
            }
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return ctx;
}

function ToastItemView({
  toast,
  onDismiss
}: {
  toast: ToastItem;
  onDismiss: () => void;
}) {
  const toneStyles: Record<NonNullable<ToastItem["tone"]>, string> = {
    info: "border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100",
    success:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200",
    error:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200"
  };

  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 4000);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className={cn(
        "flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 shadow-lg transition-all",
        toneStyles[toast.tone ?? "info"]
      )}
      role="status"
    >
      <div className="flex-1">
        <p className="font-medium">{toast.title}</p>
        {toast.description ? (
          <p className="mt-1 text-sm opacity-80">{toast.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        className="text-sm font-medium opacity-60 transition-opacity hover:opacity-100"
        onClick={onDismiss}
        aria-label="닫기"
      >
        닫기
      </button>
    </div>
  );
}
