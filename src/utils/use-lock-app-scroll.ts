"use client";

import { useEffect } from "react";

export function useLockAppScroll(locked = true) {
  useEffect(() => {
    if (!locked) return;
    const scroller = document.querySelector<HTMLElement>(".app-scroll");
    const previousScroller = scroller?.style.overflow ?? "";
    const previousBody = document.body.style.overflow;
    if (scroller) scroller.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      if (scroller) scroller.style.overflow = previousScroller;
      document.body.style.overflow = previousBody;
    };
  }, [locked]);
}
