import type { Locale } from "@/model/constants";
import { platformFields, PLATFORM_REVIEW_DATE, type OnlineGoldPlatform, type PlatformFact, type PlatformField } from "@/utils/online-gold-platforms";

import { silverPlatformFields } from "@/utils/online-silver-platforms";

const groups: { fa: string; en: string; fields: PlatformField[]; stacked?: boolean }[] = [
  { fa: "وام و اعتبار", en: "Loans and credit", fields: ["loan", "credit", "installments"], stacked: true },
  { fa: "خدمات طلا", en: "Gold services", fields: ["physical", "gift"], stacked: true },
  { fa: "کارمزد معاملات", en: "Trading fees", fields: ["buyFee", "sellFee"] },
  { fa: "واریز و برداشت", en: "Deposits and withdrawals", fields: ["settlement", "withdrawal", "deposit"] },
];

function FactBadge({ fact, locale }: { fact: PlatformFact; locale: Locale }) {
  const fa = locale === "fa";
  const available = fact.availability === "available";
  const unavailable = fact.availability === "unavailable";
  const unknown = fact.evidence === "unknown" || fact.availability === "unknown";
  const badge = available ? (fa ? "دارد" : "Available")
    : unavailable ? (fa ? "ندارد" : "Unavailable")
    : unknown ? (fa ? "اطلاعات ندارد" : "Not verified") : null;
  if (!badge) return null;
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4 ${available ? "bg-income/10 text-income" : "bg-danger/10 text-danger"}`}>{badge}</span>;
}

export function OnlineGoldDetails({ platform, locale }: { platform: OnlineGoldPlatform; locale: Locale }) {
  const fa = locale === "fa";
  const fields = platform.metal === "silver" ? silverPlatformFields : platformFields;
  const reviewed = new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(PLATFORM_REVIEW_DATE + "T12:00:00Z"));
  return <div dir={fa ? "rtl" : "ltr"} className="space-y-3 px-1 pt-3">
    {groups.map(group => {
      const heading = platform.metal === "silver" && group.en === "Gold services" ? (fa ? "خدمات نقره" : "Silver services") : group[locale];
      return <section key={group.en} aria-label={heading} className="rounded-xl bg-bg p-3">
      <h3 className="mb-1 text-[13px] font-bold">{heading}</h3>
      <dl className="divide-y divide-line">
        {group.fields.map(key => {
          const fact = platform.facts[key];
          return <div key={key} data-platform-field={key} className={`min-w-0 py-2.5 last:pb-0 ${group.stacked ? "space-y-1" : "grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] items-start gap-2"}`}>
            <dt className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
              <span>{fields[key][locale]}</span>
              {group.stacked ? <FactBadge fact={fact} locale={locale} /> : null}
            </dt>
            <dd className={`min-w-0 space-y-1 text-xs leading-5 ${group.stacked ? "" : "text-end"}`}>
              {fact.evidence !== "unknown" && <p className="break-words font-semibold">{fact.value[locale].replaceAll("گزارش‌شده", "اعلامی")}{fact.evidence === "reported" ? <span className="muted font-normal"> {fa ? "(منبع غیررسمی)" : "(third-party source)"}</span> : null}</p>}
              {!group.stacked && <div className="flex justify-end"><FactBadge fact={fact} locale={locale} /></div>}
            </dd>
          </div>;
        })}
      </dl>
    </section>; })}
    <p className="muted text-[11px] leading-5">{fa ? "آخرین بررسی:" : "Last reviewed:"} {reviewed}. {fa ? "سقف‌ها و کارمزدها ممکن است با سطح حساب، روش پرداخت و زمان تغییر کنند. «اطلاعات ندارد» به معنی نبود سرویس نیست؛ نرخ و شرایط نهایی را در سامانه بررسی کنید." : "Limits and fees can vary by account, payment method and time. Unverified does not mean unavailable; check final terms in the platform."}</p>
  </div>;
}
