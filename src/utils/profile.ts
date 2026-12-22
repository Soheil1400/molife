import type { Locale } from "@/model/constants";
import { formatGrouped } from "@/utils/format";

export type UserProfile = {
  firstName: string;
  lastName: string;
  job: string;
  age: number | null;
  goalTitle: string;
  goalAmount: number | null;
};

const LIMITS = {
  firstName: 40,
  lastName: 40,
  job: 60,
  goalTitle: 80,
};

const PLACEHOLDER_NAMES = new Set([
  "کاربر تست",
  "کاربر",
  "test",
  "test user",
  "demo",
]);

export function welcomeTitle(firstName: string, locale: Locale, fallback: string) {
  const name = firstName.trim();
  if (!name) return fallback;
  if (PLACEHOLDER_NAMES.has(name) || PLACEHOLDER_NAMES.has(name.toLowerCase())) {
    return locale === "fa" ? "خوش اومدی" : "Welcome";
  }
  return locale === "fa" ? `${name} عزیز خوش اومدی` : `Welcome, ${name}`;
}

export function goalFill(current: number, goalAmount: number | null) {
  if (goalAmount == null || !Number.isFinite(goalAmount) || goalAmount <= 0) return null;
  if (!Number.isFinite(current) || current <= 0) return 0;
  return Math.min(100, (current / goalAmount) * 100);
}

export function formatGoalPercent(percent: number, locale: Locale) {
  const digits = percent > 0 && percent < 10 ? 1 : 0;
  const rounded = Number(percent.toFixed(digits));
  const label = formatGrouped(rounded, locale, digits);
  return locale === "fa" ? `${label}٪` : `${label}%`;
}

export function goalEmoji(percent: number) {
  if (percent >= 100) return "🏆";
  if (percent >= 80) return "🚀";
  if (percent >= 60) return "🔥";
  if (percent >= 40) return "💪";
  if (percent >= 20) return "🙂";
  return "🌱";
}

export type GoalMood = "start" | "underHalf" | "half" | "overHalf" | "close" | "done";

export function goalMood(percent: number): GoalMood {
  if (percent >= 100) return "done";
  if (percent >= 80) return "close";
  if (percent > 55) return "overHalf";
  if (percent >= 45) return "half";
  if (percent >= 20) return "underHalf";
  return "start";
}

function text(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

export function parseProfileInput(body: unknown): UserProfile | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const firstName = text(input.firstName, LIMITS.firstName);
  const lastName = text(input.lastName, LIMITS.lastName);
  const job = text(input.job, LIMITS.job);
  const goalTitle = text(input.goalTitle, LIMITS.goalTitle);

  let age: number | null = null;
  if (input.age !== null && input.age !== "" && input.age !== undefined) {
    const parsed = Number(input.age);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) return null;
    age = parsed;
  }

  let goalAmount: number | null = null;
  if (
    input.goalAmount !== null &&
    input.goalAmount !== "" &&
    input.goalAmount !== undefined
  ) {
    const parsed = Number(input.goalAmount);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1e15) return null;
    goalAmount = parsed;
  }

  return { firstName, lastName, job, age, goalTitle, goalAmount };
}
