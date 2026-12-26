export function MarketKindBadge({ label }: { label?: string | null }) {
  if (!label) return null;
  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-bg px-1.5 py-0.5 text-[10px] font-medium text-muted">
      {label}
    </span>
  );
}
