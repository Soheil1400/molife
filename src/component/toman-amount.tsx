import { formatGrouped } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function TomanAmount({
  value,
  locale,
  dict,
  className,
}: {
  value: number;
  locale: Locale;
  dict: Dictionary;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-baseline gap-0.5 whitespace-nowrap ${className ?? ""}`}>
      <span>{formatGrouped(Math.round(value), locale)}</span>
      <span className="text-[10px] font-medium leading-none opacity-80">{dict.toman}</span>
    </span>
  );
}
