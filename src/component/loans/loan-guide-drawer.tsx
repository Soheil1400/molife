"use client";

import { LoanGuide } from "@/component/loans/loan-guide";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanOfferRecord } from "@/model/loan";

export function LoanGuideDrawer({
  visible,
  locale,
  dict,
  offers,
  bankLabel,
  onClose,
  onPick,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  offers: LoanOfferRecord[];
  bankLabel: (id: string) => string;
  onClose: () => void;
  onPick: (offer: LoanOfferRecord) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="mb-4 text-lg font-bold">{dict.loanGuideTitle}</p>
        <LoanGuide
          locale={locale}
          dict={dict}
          offers={offers}
          bankLabel={bankLabel}
          onPick={onPick}
          hideHeader
        />
      </div>
    </div>
  );
}
