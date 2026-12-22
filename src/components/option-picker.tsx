"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export function OptionPicker<T extends string>({
  label,
  labelIcon,
  value,
  options,
  onChange,
  renderIcon,
  renderLabel,
}: {
  label: string;
  labelIcon?: ReactNode;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  renderIcon: (value: T, selected: boolean) => ReactNode;
  renderLabel: (value: T) => string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm muted">
        {labelIcon}
        {label}
      </p>
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-2xl border border-line bg-bg px-4 py-3"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          {renderIcon(value, true)}
          <span className="font-semibold">{renderLabel(value)}</span>
        </span>
        <ChevronDown
          size={18}
          className={`muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div className="mt-2 overflow-hidden rounded-2xl border border-line bg-bg">
          {options.map((item) => {
            const selected = item === value;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  onChange(item);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-3 text-sm ${
                  selected ? "accent-btn font-semibold" : "border-t border-line first:border-t-0"
                }`}
              >
                <span className="flex items-center gap-2">
                  {renderIcon(item, selected)}
                  <span>{renderLabel(item)}</span>
                </span>
                {selected ? <Check size={16} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
