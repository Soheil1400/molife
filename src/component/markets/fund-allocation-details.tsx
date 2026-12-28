import type { Locale } from "@/model/constants";
import { fundAllocation, type AllocationKey, type FundCategory } from "@/utils/fund-allocations";

const labels: Record<AllocationKey, Record<Locale, string>> = {
  bullion: { fa: "شمش طلا", en: "Gold bullion" },
  coin: { fa: "سکه طلا", en: "Gold coins" },
  silver: { fa: "نقره", en: "Silver" },
  bonds: { fa: "اوراق با درآمد ثابت", en: "Fixed-income securities" },
  cash: { fa: "نقد و سپرده بانکی", en: "Cash and bank deposits" },
  equityCommodity: { fa: "سهام و گواهی سپرده کالایی", en: "Shares and commodity certificates" },
  other: { fa: "سایر دارایی‌ها", en: "Other assets" },
  unclassified: { fa: "سهم تفکیک‌نشده", en: "Unclassified share" },
};

export function FundAllocationDetails({ id, category, locale }: { id: string; category: FundCategory; locale: Locale }) {
  const fa = locale === "fa";
  const allocation = fundAllocation(id, category);
  const title = fa ? "ترکیب دارایی‌ها" : "Asset allocation";
  const percent = new Intl.NumberFormat(fa ? "fa-IR" : "en-US", { style: "percent", maximumFractionDigits: 2 });
  const date = allocation && new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(allocation.date + "T12:00:00Z"));
  return <section aria-label={title} className="mt-3 space-y-3 rounded-xl bg-bg p-3" dir={fa ? "rtl" : "ltr"}>
    <h3 className="text-sm font-bold">{title}</h3>
    {!allocation ? <p className="muted text-xs leading-6">{fa ? "درصد ترکیب دارایی این صندوق در دسترس نیست." : "Asset allocation percentages are unavailable for this fund."}</p> : <>
      <dl className="space-y-3">
        {allocation.rows.map(row => <div key={row.key} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <dt className="min-w-0 font-medium">{labels[row.key][locale]}</dt>
            <dd className="shrink-0 font-semibold tabular-nums" dir="ltr">
              {row.percent === null ? <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-red-400">{fa ? "نامشخص" : "Unknown"}</span> : percent.format(row.percent / 100)}
            </dd>
          </div>
          {row.percent !== null && <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
            <div className={`h-full rounded-full ${row.key === "unclassified" ? "bg-neutral-500" : "bg-accent"}`} style={{ width: `${row.percent}%` }} />
          </div>}
        </div>)}
      </dl>
      <p className="muted text-[11px] leading-5">
        {category === "goldFunds" ? (fa ? "فاندبیس · آخرین بررسی:" : "Fundbase · Reviewed:") : (fa ? "چشم بورس · تاریخ گزارش:" : "BourseEye · Report date:")} {date}.
        {" "}{category === "goldFunds" ? (fa ? "تاریخ پرتفوی در منبع مشخص نیست؛ درصدها ممکن است گرد شده باشند." : "Portfolio date unspecified; percentages may be rounded.") : (fa ? "سهم تفکیک‌نشده، اختلاف مجموع درصدهای در دسترس با ۱۰۰٪ است." : "Unclassified is the remainder of available percentages to 100%.")}
      </p>
    </>}
  </section>;
}
