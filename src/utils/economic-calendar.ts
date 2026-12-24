import type { EconomicCalendarEvent } from "@/model/economic-calendar";

export const RELEASE_POLL_MS = 3 * 60 * 1000;

const LOWER_IS_BETTER = new Set([
  "Unemployment Rate",
  "Initial Jobless Claims",
]);

export type ActualTone = "better" | "worse" | "same" | null;
export type ImpactLevel = "high" | "medium" | null;

export function actualTone(
  title: string,
  actual: number | null | undefined,
  forecast: number | null | undefined,
): ActualTone {
  if (actual == null || forecast == null) return null;
  if (actual === forecast) return "same";
  const higher = actual > forecast;
  const better = LOWER_IS_BETTER.has(title) ? !higher : higher;
  return better ? "better" : "worse";
}

export function impactLevel(importance: number | null | undefined): ImpactLevel {
  if (importance == null) return null;
  if (importance >= 1) return "high";
  if (importance === 0) return "medium";
  return null;
}

export function awaitingRelease(event: EconomicCalendarEvent, now = Date.now()) {
  if (event.actual != null) return false;
  const releasedAt = Date.parse(event.at);
  return Number.isFinite(releasedAt) && now >= releasedAt && now <= releasedAt + RELEASE_POLL_MS;
}

export function nextCalendarPollMs(events: readonly EconomicCalendarEvent[], now = Date.now()) {
  if (events.some((event) => awaitingRelease(event, now))) return 10_000;
  const upcoming = events
    .filter((event) => event.actual == null)
    .map((event) => Date.parse(event.at))
    .filter((time) => Number.isFinite(time) && time > now)
    .sort((left, right) => left - right)[0];
  if (upcoming == null) return false;
  const wait = upcoming - now;
  if (wait > 15 * 60_000) return false;
  return Math.max(1_000, Math.min(wait, 15_000));
}
