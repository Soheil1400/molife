"use client";

import { useEffect, useRef } from "react";

export function usePullToRefresh(onRefresh: () => Promise<void> | void, enabled = true) {
  const startY = useRef<number | null>(null);
  const pulling = useRef(false);
  const refreshRef = useRef(onRefresh);

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    if (!enabled) return;
    function onTouchStart(event: TouchEvent) {
      if (window.scrollY > 0) {
        startY.current = null;
        return;
      }
      startY.current = event.touches[0]?.clientY ?? null;
      pulling.current = false;
    }
    function onTouchMove(event: TouchEvent) {
      if (startY.current == null) return;
      const delta = (event.touches[0]?.clientY ?? startY.current) - startY.current;
      pulling.current = delta > 72;
    }
    function onTouchEnd() {
      if (pulling.current) void refreshRef.current();
      startY.current = null;
      pulling.current = false;
    }
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [enabled]);
}
