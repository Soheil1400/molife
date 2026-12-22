"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function MarketDescription({
  lines,
  title,
}: {
  lines: string[];
  title: string;
}) {
  const [open, setOpen] = useState(false);
  if (lines.length === 0) return null;

  return (
    <div className="mt-4">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2.5 text-start"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="text-sm font-semibold">{title}</span>
        <ChevronDown
          size={18}
          className={`muted transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden" inert={!open ? true : undefined}>
          <div className="space-y-2 px-1 pt-3 text-sm leading-7">
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
