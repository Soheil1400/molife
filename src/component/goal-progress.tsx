"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import {
  formatGoalPercent,
  goalEmoji,
  goalFill,
  goalMood,
  type GoalMood,
} from "@/utils/profile";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

const MOOD_COPY: Record<GoalMood, keyof Dictionary> = {
  start: "goalMoodStart",
  underHalf: "goalMoodUnderHalf",
  half: "goalMoodHalf",
  overHalf: "goalMoodOverHalf",
  close: "goalMoodClose",
  done: "goalMoodDone",
};

export function GoalProgress({
  current,
  goalAmount,
  locale,
  dict,
}: {
  current: number;
  goalAmount: number | null;
  locale: Locale;
  dict: Dictionary;
}) {
  const percent = goalFill(current, goalAmount);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (percent == null) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      setShown(0);
      inner = requestAnimationFrame(() => setShown(percent));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [percent]);

  if (percent == null) {
    return (
      <Link href="/profile" className="mt-4 block rounded-lg bg-bg px-3 py-3 text-sm font-semibold">
        {dict.setFinancialGoal}
      </Link>
    );
  }

  const mood = goalMood(percent);
  return (
    <div className="mt-3 pt-8">
      <div className="flex items-center gap-2">
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
          <span className="relative inline-flex">
            <span className="goal-quote">
              {dict[MOOD_COPY[mood]]}
              <svg className="goal-quote-tail" viewBox="0 0 18 16" aria-hidden>
                <path
                  d="M0 5C1.2 8.2 4.2 12.2 9.2 15.2C6.6 11.4 9.4 7.2 17 5V0H0Z"
                  fill="var(--bg-elevated)"
                />
                <path
                  d="M0.8 5.2C2 8.2 4.6 12 9.2 14.6C6.8 11.2 9.4 7.4 16.2 5.2"
                  fill="none"
                  stroke="color-mix(in srgb, var(--text) 72%, transparent)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span aria-hidden className="text-base leading-none">
              {goalEmoji(percent)}
            </span>
          </span>
          {formatGoalPercent(percent, locale)}
        </span>
        <div
          className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-bg"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          aria-label={dict.goalProgress}
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-out"
            style={{ width: `${shown}%` }}
          />
        </div>
        <Link
          href="/profile"
          className="muted accent-toggle flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors"
          aria-label={dict.editFinancialGoal}
        >
          <Pencil size={14} />
        </Link>
      </div>
    </div>
  );
}
