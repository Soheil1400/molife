import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { formatToman } from "@/utils/format";

export function PaymentStatusAmounts({
  paid,
  remaining,
  locale,
  dict,
  boxed = false,
}: {
  paid: number;
  remaining: number;
  locale: Locale;
  dict: Dictionary;
  boxed?: boolean;
}) {
  const boxClass = boxed ? "rounded-lg bg-card px-3 py-2" : "";

  return (
    <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px] leading-4">
      <div className={boxClass}>
        <dt className="muted">{dict.loanPaid}</dt>
        <dd className="mt-0.5 font-semibold">{formatToman(paid, locale)}</dd>
      </div>
      <div className={`text-end ${boxClass}`}>
        <dt className="muted">{dict.loanRemaining}</dt>
        <dd className="mt-0.5 font-semibold">{formatToman(remaining, locale)}</dd>
      </div>
    </dl>
  );
}
