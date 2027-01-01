import type { Snack } from "@/model/ui";

export function Snackbar({ snack }: { snack: Snack }) {
  return (
    <div
      className="snackbar fixed top-6 left-1/2 z-50 w-max max-w-[min(calc(100%-2.5rem),280px)] -translate-x-1/2 rounded-xl px-3 py-2 text-center text-xs font-semibold shadow-[var(--shadow-nav)]"
      data-tone={snack.tone}
      role="status"
    >
      {snack.text}
    </div>
  );
}
