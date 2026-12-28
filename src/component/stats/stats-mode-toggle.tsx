"use client";

import { BanknoteArrowDown, BanknoteArrowUp } from "lucide-react";
import type { Dictionary } from "@/model/i18n";

export function StatsModeToggle({
  mode,
  dict,
  onChange,
}: {
  mode: "income" | "expense";
  dict: Dictionary;
  onChange: (mode: "income" | "expense") => void;
}) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-card p-1">
      {(["income", "expense"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={mode === item}
          onClick={() => onChange(item)}
          className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold ${
            mode === item ? "accent-btn" : "muted"
          }`}
        >
          {item === "income" ? <BanknoteArrowDown size={16} /> : <BanknoteArrowUp size={16} />}
          {item === "income" ? dict.income : dict.spending}
        </button>
      ))}
    </div>
  );
}
