"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/model/constants";
import type { PlatformSource } from "@/utils/online-gold-platforms";

export function MarketDescription({
  lines,
  title,
  locale = "fa",
  sources = [],
}: {
  lines: string[];
  title: string;
  locale?: Locale;
  sources?: readonly PlatformSource[];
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
            {sources.length > 0 ? (
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                {sources.map((source) => (
                  <li key={source.href}>
                    <a href={source.href} target="_blank" rel="noreferrer" className="muted underline underline-offset-2">
                      {source[locale]}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
