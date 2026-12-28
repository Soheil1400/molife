"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";

export function ReportSheet({ title, closeLabel, onClose, children }: {
  title: string; closeLabel: string; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useLockAppScroll();
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement;
    ref.current?.focus();
    return () => previousFocus.current?.focus();
  }, []);
  return <div className="fixed inset-0 z-50 flex items-end justify-center">
    <button type="button" tabIndex={-1} className="absolute inset-0 bg-black/35" aria-label={closeLabel} onClick={onClose} />
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
      onKeyDown={event => {
        if (event.key === "Escape") onClose();
        if (event.key === "Tab") {
          const elements = ref.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)");
          if (!elements?.length) return;
          const first = elements[0], last = elements[elements.length - 1];
          if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      }}
      className="relative max-h-[85dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] outline-none">
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" className="card flex h-9 w-9 items-center justify-center" onClick={onClose} aria-label={closeLabel}><X size={18} /></button>
      </div>
      {children}
    </div>
  </div>;
}
