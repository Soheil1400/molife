"use client";

import { useEffect, useState } from "react";
import { QUOTE_SCROLL_DEBOUNCE_MS, QUOTE_VIEWPORT_MARGIN } from "@/utils/quote-ttl";

function withMargin(orderedIds: string[], visibleIds: string[], margin: number) {
  if (orderedIds.length === 0) return [];
  const visible = new Set(visibleIds);
  const indexes = orderedIds
    .map((id, index) => (visible.has(id) ? index : -1))
    .filter((index) => index >= 0);
  if (indexes.length === 0) return orderedIds.slice(0, Math.min(orderedIds.length, 8 + margin));
  const start = Math.max(0, Math.min(...indexes) - margin);
  const end = Math.min(orderedIds.length, Math.max(...indexes) + margin + 1);
  return orderedIds.slice(start, end);
}

export function useVisibleMarketIds(
  orderedIds: string[],
  options?: { margin?: number; debounceMs?: number },
) {
  const margin = options?.margin ?? QUOTE_VIEWPORT_MARGIN;
  const debounceMs = options?.debounceMs ?? QUOTE_SCROLL_DEBOUNCE_MS;
  const key = orderedIds.join(",");
  const initialIds = orderedIds.slice(0, Math.min(orderedIds.length, 8 + margin));
  const [visibleIds, setVisibleIds] = useState(initialIds);
  const [seenKey, setSeenKey] = useState(key);
  if (seenKey !== key) {
    setSeenKey(key);
    setVisibleIds(initialIds);
  }

  useEffect(() => {
    if (!key) return;
    const ids = key.split(",");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observed = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.quoteId;
        if (!id) continue;
        if (entry.isIntersecting) observed.add(id);
        else observed.delete(id);
      }
      window.clearTimeout(timer);
      timer = setTimeout(() => {
        setVisibleIds(withMargin(ids, [...observed], margin));
      }, debounceMs);
    }, { root: null, rootMargin: "80px 0px", threshold: 0.01 });

    function watchNodes() {
      document.querySelectorAll<HTMLElement>("[data-quote-id]").forEach((node) => observer.observe(node));
    }
    watchNodes();
    const mutation = new MutationObserver(watchNodes);
    mutation.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      mutation.disconnect();
    };
  }, [debounceMs, key, margin]);

  return visibleIds;
}
