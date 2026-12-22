export const DEMO_EMAIL = "test@example.com";

export const DEMO_PROFILE = {
  name: "آریا",
  lastName: "محمدی",
  job: "طراح محصول",
  age: 28,
  goalTitle: null,
  goalAmount: 4_000_000_000,
} as const;

export function demoProfileNeedsFill(user: {
  name: string;
  lastName: string | null;
  job: string | null;
  age: number | null;
  goalAmount: number | null;
}) {
  return (
    user.name === "کاربر تست" ||
    !user.lastName ||
    !user.job ||
    user.age == null ||
    user.goalAmount == null
  );
}
