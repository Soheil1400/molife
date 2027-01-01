import { ChartPie } from "lucide-react";
import { AnimatedNumber } from "@/component/animated-number";
import { GoalProgress } from "@/component/goal-progress";
import { formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function AssetPortfolioSummary({ total, priceUnavailable, profile, locale, dict, onOpenAllocation }: {
  total: number;
  priceUnavailable: boolean | undefined;
  profile: { goalAmount: number | null } | null | undefined;
  locale: Locale;
  dict: Dictionary;
  onOpenAllocation: () => void;
}) {
  return (
    <section className="card mb-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="muted text-sm">{dict.totalAssets}</p>
        <button type="button" className="card flex h-9 w-9 items-center justify-center"
          aria-label={locale === "fa" ? "نمودار ترکیب دارایی‌ها" : "Asset allocation chart"} aria-haspopup="dialog"
          onClick={onOpenAllocation}><ChartPie size={19} /></button>
      </div>
      <p className="mt-2 text-xl font-bold">
        <AnimatedNumber value={total} format={(value) => formatToman(value, locale)} />
      </p>
      <p className="muted mt-2 text-xs">
        {priceUnavailable ? dict.assetPricesIncomplete : dict.netWorthHint}
      </p>
      {profile ? (
        <GoalProgress
          current={total}
          goalAmount={profile.goalAmount}
          locale={locale}
          dict={dict}
        />
      ) : null}
    </section>
  );
}
