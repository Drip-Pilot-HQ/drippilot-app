"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X, type LucideIcon } from "lucide-react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex="0"]';

interface ModalProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClose: () => void;
  children: React.ReactNode;
  /** Stays visible below the content. */
  footer: React.ReactNode;
}

/** A dialog in the middle of the screen, on a phone a sheet at the bottom. Render it only while it is open. */
export function Modal({
  title,
  description,
  icon: Icon,
  onClose,
  children,
  footer,
}: ModalProps) {
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // An open list in the dialog handles its own Escape.
    if (event.defaultPrevented) return;
    if (event.key === "Escape") onClose();
    if (event.key === "Tab") keepFocusInside(event, panelRef.current);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onKeyDown={handleKeyDown}
    >
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-200 starting:opacity-0"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        tabIndex={-1}
        className="relative w-full sm:max-w-xl bg-white rounded-t-[28px] sm:rounded-[32px] shadow-2xl flex flex-col max-h-[92dvh] outline-none! transition-[opacity,translate] duration-200 ease-out starting:opacity-0 starting:translate-y-4"
      >
        <div className="flex items-start justify-between gap-3 px-5 sm:px-8 pt-5 sm:pt-7 pb-4 shrink-0 border-b border-slate-100">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id={`${id}-title`}
                className="text-xl sm:text-2xl font-black text-slate-900 text-balance"
              >
                {title}
              </h2>
              <p
                id={`${id}-description`}
                className="text-slate-500 text-xs sm:text-sm font-medium"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 -mr-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain flex-1 px-5 sm:px-8 py-5 sm:py-6">
          {children}
        </div>

        <div className="flex items-center gap-3 shrink-0 border-t border-slate-100 px-5 sm:px-8 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6">
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function keepFocusInside(
  event: React.KeyboardEvent,
  panel: HTMLElement | null,
) {
  const items = panel?.querySelectorAll<HTMLElement>(FOCUSABLE);
  if (!panel || !items?.length) return;
  const [first, last] = [items[0], items[items.length - 1]];
  const { activeElement } = document;
  if (event.shiftKey && (activeElement === first || activeElement === panel)) {
    event.preventDefault();
    last.focus();
  }
  if (!event.shiftKey && activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
