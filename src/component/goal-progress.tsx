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
    setShown(0);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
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
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
          <span aria-hidden>{goalEmoji(percent)}</span>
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
          className="muted flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          aria-label={dict.editFinancialGoal}
        >
          <Pencil size={14} />
        </Link>
      </div>
      <p className="muted mt-2 rounded-lg bg-bg px-2.5 py-1.5 text-[11px] leading-4">
        {dict[MOOD_COPY[mood]]}
      </p>
    </div>
  );
}
