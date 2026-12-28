"use client";

import type { ReactNode } from "react";
import type { Dictionary } from "@/model/i18n";

export function HistoryDrawer({
  visible,
  title,
  subtitle,
  empty,
  dict,
  maxHeightClass = "max-h-[88dvh]",
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  empty: boolean;
  dict: Dictionary;
  maxHeightClass?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative ${maxHeightClass} w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className={`${subtitle ? "mb-1" : "mb-4"} text-base font-bold`}>{title}</p>
        {subtitle ? <p className="muted mb-4 text-xs">{subtitle}</p> : null}
        {empty ? <p className="muted text-xs">{dict.emptyHistory}</p> : <div className="space-y-4">{children}</div>}
      </div>
    </div>
  );
}
