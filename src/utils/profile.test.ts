import { describe, expect, it } from "vitest";
import {
  formatGoalPercent,
  goalEmoji,
  goalFill,
  goalMood,
  parseProfileInput,
  welcomeTitle,
} from "@/utils/profile";

describe("profile", () => {
  it("builds a welcome title from the first name", () => {
    expect(welcomeTitle("سهیل", "fa", "مدیر مالی")).toBe("سهیل عزیز خوش اومدی");
    expect(welcomeTitle("Soheil", "en", "Money Manager")).toBe("Welcome, Soheil");
    expect(welcomeTitle("  ", "fa", "مدیر مالی")).toBe("مدیر مالی");
    expect(welcomeTitle("کاربر تست", "fa", "مدیر مالی")).toBe("خوش اومدی");
  });

  it("fills the goal bar from current assets", () => {
    expect(goalFill(250, 1000)).toBe(25);
    expect(goalFill(1500, 1000)).toBe(100);
    expect(goalFill(0, 1000)).toBe(0);
    expect(goalFill(100, null)).toBeNull();
  });

  it("formats the filled percent", () => {
    expect(formatGoalPercent(25, "en")).toBe("25%");
    expect(formatGoalPercent(4.26, "en")).toBe("4.3%");
  });

  it("picks an emoji and mood for each stretch of the goal", () => {
    expect(goalEmoji(10)).toBe("🌱");
    expect(goalEmoji(25)).toBe("🙂");
    expect(goalEmoji(50)).toBe("💪");
    expect(goalEmoji(85)).toBe("🚀");
    expect(goalEmoji(100)).toBe("🏆");
    expect(goalMood(10)).toBe("start");
    expect(goalMood(30)).toBe("underHalf");
    expect(goalMood(50)).toBe("half");
    expect(goalMood(70)).toBe("overHalf");
    expect(goalMood(90)).toBe("close");
    expect(goalMood(100)).toBe("done");
  });

  it("parses profile fields and rejects an invalid age", () => {
    expect(
      parseProfileInput({
        firstName: " سهیل ",
        lastName: "کریمی",
        job: "برنامه‌نویس",
        age: 29,
        goalTitle: "خانه",
        goalAmount: 5_000_000_000,
      }),
    ).toEqual({
      firstName: "سهیل",
      lastName: "کریمی",
      job: "برنامه‌نویس",
      age: 29,
      goalTitle: "خانه",
      goalAmount: 5_000_000_000,
    });
    expect(parseProfileInput({ age: 0 })).toBeNull();
  });
});
