"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Placement = "center" | "left" | "right";

const placements: Record<Placement, string> = {
  center:
    "m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] rounded-lg open:animate-[dialog-in_160ms_ease-out]",
  left: "m-0 mr-auto h-dvh max-h-dvh w-[min(22rem,88vw)] open:animate-[drawer-left_200ms_ease-out]",
  right: "m-0 ml-auto h-dvh max-h-dvh w-[min(26rem,92vw)] open:animate-[drawer-right_200ms_ease-out]",
};

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: string;
  placement?: Placement;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Modal built on the native dialog element, which provides focus trapping and Escape handling. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  placement = "center",
  footer,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Declared first so it records the focused control before the dialog takes focus.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the element itself, not its content, is a click on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "max-w-none overflow-hidden bg-white p-0 text-ink shadow-float backdrop:bg-ink/55",
        placements[placement],
        className,
      )}
    >
      {open ? (
        <div className={cn("flex flex-col", placement === "center" ? "max-h-[calc(100dvh-2rem)]" : "h-dvh")}>
          {/* Plain divs: a header element here would be announced as a page banner. */}
          <div data-dialog-header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div className="min-w-0">
              <h2 id={titleId} className="type-subheading text-ink">
                {title}
              </h2>
              {description ? <p className="mt-0.5 text-sm text-grey-500">{description}</p> : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="-mt-1.5 -mr-2 grid size-10 shrink-0 place-items-center rounded-sm text-grey-500 hover:bg-grey-100 hover:text-ink"
              aria-label="Close"
            >
              <X className="size-icon-lg" aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>
          {footer ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas px-6 py-4">
              {footer}
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
