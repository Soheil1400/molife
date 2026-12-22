"use client";

import { useEffect, useRef, useState } from "react";

export function AnimatedNumber({
  value,
  format,
  className = "",
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const [tone, setTone] = useState<"up" | "down" | null>(null);
  const displayRef = useRef(value);
  const frameRef = useRef(0);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      displayRef.current = value;
      setDisplay(value);
      return;
    }

    const from = displayRef.current;
    const to = value;
    if (from === to) return;

    setTone(to > from ? "up" : "down");
    const start = performance.now();
    const duration = 2000;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const next = from + (to - from) * progress;
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
        return;
      }
      displayRef.current = to;
      setDisplay(to);
      setTone(null);
    };

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value]);

  return (
    <span
      className={`${className} ${
        tone === "up" ? "text-income" : tone === "down" ? "text-danger" : ""
      }`}
    >
      {format(display)}
    </span>
  );
}
