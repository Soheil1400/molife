"use client";

import { BankIcon } from "@/component/bank-icon";
import { formatPlainNumber } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanOfferRecord } from "@/model/loan";

export function LoanGuide({
  locale,
  dict,
  offers,
  bankLabel,
  onPick,
  hideHeader = false,
}: {
  locale: Locale;
  dict: Dictionary;
  offers: LoanOfferRecord[];
  bankLabel: (id: string) => string;
  onPick: (offer: LoanOfferRecord) => void;
  hideHeader?: boolean;
}) {
  return (
    <section className="mb-4 space-y-3">
      {hideHeader ? (
        <p className="muted text-sm">{dict.loanGuideHint}</p>
      ) : (
        <div>
          <h2 className="font-semibold">{dict.loanGuideTitle}</h2>
          <p className="muted mt-1 text-sm">{dict.loanGuideHint}</p>
        </div>
      )}
      <div className="space-y-2">
        {offers.map((offer) => {
          const kind =
            offer.kind === "qard"
              ? dict.qardLoan
              : offer.kind === "choice"
                ? dict.choiceLoan
                : dict.murabahaLoan;
          const rateLabel = offer.kind === "qard" ? dict.loanFee : dict.loanInterest;
          return (
            <button
              key={offer.id}
              type="button"
              className="card flex w-full items-start gap-3 p-4 text-start"
              onClick={() => onPick(offer)}
            >
              <BankIcon bank={offer.bank} size={48} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {locale === "fa" ? offer.titleFa : offer.titleEn}
                </span>
                <span className="muted mt-0.5 block text-xs">{bankLabel(offer.bank)}</span>
                <span className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-bg px-2 py-1 text-xs font-semibold">{kind}</span>
                  <span className="rounded-full bg-bg px-2 py-1 text-xs font-semibold">
                    {rateLabel} {formatPlainNumber(offer.rate, locale)}٪
                  </span>
                </span>
                <span className="muted mt-2 block text-xs">
                  {locale === "fa" ? offer.noteFa : offer.noteEn}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
