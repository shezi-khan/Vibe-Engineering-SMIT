"use client";

import { createContext, useContext, useState, useCallback, type ReactNode, createElement } from "react";

export type ToastVariant = "default" | "destructive" | "success";

export type Toast = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastContextType = {
  toasts: Toast[];
  toast: (props: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((props: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...props, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = { toasts, toast, dismiss };

  return createElement(ToastContext.Provider, { value },
    children,
    createElement(ToastViewport, { toasts, onDismiss: dismiss })
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastViewport({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return createElement(
    "div",
    {
      className: "fixed bottom-4 right-4 z-50 flex flex-col gap-2",
      ariaLive: "polite",
      ariaLabel: "Notifications",
    },
    ...toasts.map((t) => createElement(ToastItem, { key: t.id, toast: t, onDismiss }))
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const variantClasses = {
    default: "bg-white border-navy/10",
    destructive: "bg-red-50 border-red-200",
    success: "bg-green-50 border-green-200",
  };

  return createElement(
    "div",
    {
      className: `flex items-start gap-3 rounded-lg border p-4 shadow-lg min-w-[300px] max-w-md animate-in slide-in-from-right ${variantClasses[toast.variant]}`,
      role: "alert",
    },
    createElement("div", { className: "flex-1" },
      toast.title && createElement("p", { className: "font-medium text-navy" }, toast.title),
      toast.description && createElement("p", { className: "mt-1 text-sm text-muted" }, toast.description)
    ),
    createElement(
      "button",
      {
        onClick: () => onDismiss(toast.id),
        className: "shrink-0 text-muted hover:text-navy",
        ariaLabel: "Dismiss",
      },
      createElement("svg", {
        width: 14,
        height: 14,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        ariaHidden: true,
      },
        createElement("line", { x1: 18, y1: 6, x2: 6, y2: 18 }),
        createElement("line", { x1: 6, y1: 6, x2: 18, y2: 18 })
      )
    )
  );
}