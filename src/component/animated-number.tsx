"use client";

import { useLayoutEffect, useRef } from "react";

const digit = /[0-9۰-۹٠-٩]/u;
const numberRun = /[\u061c\u200e\u200f+$−-]*[0-9۰-۹٠-٩](?:[0-9۰-۹٠-٩.,٬٫]*[0-9۰-۹٠-٩])?[%٪]?/u;
const rollTiming = { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

function splitFormattedNumber(text: string) {
  const match = numberRun.exec(text);
  if (!match) return null;

  const number = match[0];
  const decimalIndex = number.search(/[.٫]/u);
  const fractionStart = decimalIndex < 0 ? number.length : decimalIndex + 1;
  let integerPlace = [...number.slice(0, fractionStart)].filter((character) => digit.test(character)).length;
  let fractionPlace = 0;

  return {
    before: text.slice(0, match.index),
    after: text.slice(match.index + number.length),
    parts: [...number].map((character, index) => {
      if (!digit.test(character)) return { character, place: null };
      const place = index >= fractionStart
        ? `fraction-${fractionPlace++}`
        : `integer-${--integerPlace}`;
      return { character, place };
    }),
  };
}

export function AnimatedNumber({
  value,
  format,
  className = "",
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
}) {
  const visibleRef = useRef<HTMLSpanElement>(null);
  const previous = useRef<{ text: string; value: number } | null>(null);
  const text = format(value);
  const formatted = splitFormattedNumber(text);

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { text, value };
    const visible = visibleRef.current;
    if (!before || !visible || before.text === text || before.value === value ||
        !Number.isFinite(before.value) || !Number.isFinite(value) ||
        typeof visible.animate !== "function" ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const oldFormatted = splitFormattedNumber(before.text);
    if (!oldFormatted) return;
    const oldDigits = new Map(oldFormatted.parts.map(({ place, character }) => [place, character]));
    const direction = value > before.value ? 1 : -1;
    const animations: Animation[] = [];
    const outgoing: HTMLElement[] = [];

    for (const column of visible.querySelectorAll<HTMLElement>("[data-digit-place]")) {
      const current = column.querySelector<HTMLElement>("[data-current-digit]");
      const old = column.querySelector<HTMLElement>("[data-previous-digit]");
      const place = column.dataset.digitPlace;
      if (!current || !old || !place) continue;
      const previousDigit = oldDigits.get(place);
      if (previousDigit === current.textContent) continue;

      animations.push(current.animate([
        { transform: `translateY(${direction * 100}%)` },
        { transform: "translateY(0)" },
      ], rollTiming));

      if (previousDigit != null) {
        outgoing.push(old);
        old.textContent = previousDigit;
        const motion = old.animate([
          { transform: "translateY(0)", opacity: 1 },
          { transform: `translateY(${direction * -100}%)`, opacity: 0 },
        ], { ...rollTiming, fill: "forwards" });
        motion.onfinish = () => {
          old.textContent = "";
          motion.cancel();
        };
        animations.push(motion);
      }
    }

    if (animations.length > 0) {
      const colors = getComputedStyle(visible);
      const tone = colors.getPropertyValue(direction > 0 ? "--income" : "--danger").trim();
      if (tone) animations.push(visible.animate([{ color: tone }, { color: tone }], rollTiming));
    }

    return () => {
      for (const animation of animations) {
        animation.onfinish = null;
        animation.cancel();
      }
      for (const glyph of outgoing) glyph.textContent = "";
    };
  }, [text, value]);

  if (!formatted) return <span className={className}>{text}</span>;

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={visibleRef} aria-hidden="true">
        {formatted.before}
        <span
          dir="ltr"
          className="whitespace-nowrap tabular-nums"
          style={{ display: "inline-flex", direction: "ltr", unicodeBidi: "isolate", alignItems: "baseline" }}
        >
          {formatted.parts.map(({ character, place }, index) => place == null ? (
            <span key={`symbol-${index}`}>{character}</span>
          ) : (
            <span
              key={place}
              data-digit-place={place}
              className="relative inline-block h-[1.25em] overflow-hidden align-[-0.22em] leading-[1.25]"
            >
              <span className="block" data-current-digit>{character}</span>
              <span className="pointer-events-none absolute inset-0 block" data-previous-digit />
            </span>
          ))}
        </span>
        {formatted.after}
      </span>
    </span>
  );
}
