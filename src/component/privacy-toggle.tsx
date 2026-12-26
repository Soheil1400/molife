"use client";

import { Eye, EyeOff } from "lucide-react";
import { useApp } from "@/component/providers";

export function PrivacyToggle() {
  const { dict, hideBalances, setHideBalances } = useApp();
  return (
    <button
      type="button"
      className="card flex h-11 w-11 items-center justify-center"
      aria-pressed={hideBalances}
      aria-label={hideBalances ? dict.showBalances : dict.hideBalances}
      onClick={() => setHideBalances(!hideBalances)}
    >
      {hideBalances ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}
