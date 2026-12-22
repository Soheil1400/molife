"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { RefreshCw, Trash2 } from "lucide-react";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function RefreshButton({
  onClick,
  className = "card flex h-11 w-11 items-center justify-center",
  ...props
}: {
  onClick: () => void;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "className" | "type">) {
  const [turn, setTurn] = useState(0);

  return (
    <button
      type="button"
      className={className}
      {...props}
      onClick={() => {
        setTurn((value) => value + 1);
        onClick();
      }}
    >
      <RefreshCw
        size={18}
        className="refresh-icon"
        style={{ transform: `rotate(${turn * 180}deg)` }}
      />
    </button>
  );
}

export function TrashButton({
  onClick,
  size = 18,
  className,
  children,
  ...props
}: {
  onClick: () => void;
  size?: number;
  className?: string;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "className" | "type" | "children">) {
  const [shaking, setShaking] = useState(false);

  function trigger() {
    if (props.disabled || shaking) return;
    if (prefersReducedMotion()) {
      onClick();
      return;
    }
    setShaking(true);
  }

  return (
    <button type="button" className={className} {...props} onClick={trigger}>
      <Trash2
        size={size}
        className={`trash-icon ${shaking ? "is-shaking" : ""}`}
        onAnimationEnd={() => {
          setShaking(false);
          onClick();
        }}
      />
      {children}
    </button>
  );
}
