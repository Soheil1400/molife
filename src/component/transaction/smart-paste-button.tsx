"use client";

import { Sparkles } from "lucide-react";

export function SmartPasteButton({
  label = "ثبت هوشمند",
  hint = "تشخیص خودکار از پیامک بانکی (تکی یا چندتایی)",
  onClick,
}: {
  label?: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border border-[#C6F54D]/45 bg-gradient-to-l from-[#C6F54D]/22 via-[#C6F54D]/10 to-bg px-4 py-3.5 text-start transition active:scale-[0.98]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6F54D] text-[#101210] shadow-sm">
          <Sparkles size={19} strokeWidth={2.2} />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">{label}</p>
          <p className="muted mt-0.5 text-[11px]">{hint}</p>
        </div>
      </div>
      <span className="rounded-full bg-[#C6F54D] px-2.5 py-1 text-[10px] font-bold text-[#101210]">
        جدید
      </span>
    </button>
  );
}
