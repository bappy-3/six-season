"use client";

import { CircleCheck, Info, X } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

interface ToastInput {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  tone?: "success" | "info";
}

interface Toast extends ToastInput {
  id: number;
}

const ToastContext = createContext<(toast: ToastInput) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

const LIFETIME_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (input: ToastInput) => {
      const id = ++counter.current;
      setToasts((list) => [...list.slice(-2), { ...input, id }]);
      window.setTimeout(() => dismiss(id), LIFETIME_MS);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-88"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === "info" ? Info : CircleCheck;
          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 rounded-md border border-grey-700 bg-ink p-3 pr-2 text-white shadow-float"
            >
              <Icon className="mt-0.5 size-5 shrink-0 text-green-300" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{toast.title}</p>
                {toast.description ? <p className="text-sm text-grey-300">{toast.description}</p> : null}
                {toast.action ? (
                  <Link
                    href={toast.action.href}
                    className="mt-1 inline-block py-1 text-sm font-semibold text-green-200 underline underline-offset-2"
                  >
                    {toast.action.label}
                  </Link>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="grid size-9 shrink-0 place-items-center rounded-sm text-grey-300 hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
