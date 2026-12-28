import type { Locale } from "@/model/constants";
import { platformFields, PLATFORM_REVIEW_DATE, type OnlineGoldPlatform, type PlatformFact, type PlatformField } from "@/utils/online-gold-platforms";

const groups: { fa: string; en: string; fields: PlatformField[]; stacked?: boolean }[] = [
  { fa: "وام و اعتبار", en: "Loans and credit", fields: ["loan", "credit", "installments"], stacked: true },
  { fa: "خدمات طلا", en: "Gold services", fields: ["physical", "gift"], stacked: true },
  { fa: "کارمزد معاملات", en: "Trading fees", fields: ["buyFee", "sellFee"] },
  { fa: "واریز و برداشت", en: "Deposits and withdrawals", fields: ["settlement", "withdrawal", "deposit"] },
];

function FactBadge({ fact, locale }: { fact: PlatformFact; locale: Locale }) {
  const fa = locale === "fa";
  const badge = fact.evidence === "reported" ? (fact.availability === "available" ? (fa ? "دارد · گزارش‌شده" : "Available · reported") : (fa ? "گزارش‌شده" : "Reported"))
    : fact.evidence === "previous" ? (fa ? "بررسی قبلی" : "Previous")
    : fact.availability === "available" ? (fa ? "دارد" : "Available")
    : fact.availability === "unavailable" ? (fa ? "ندارد" : "Unavailable")
    : fact.availability === "unknown" && fact.evidence !== "unknown" ? (fa ? "تأیید نشده" : "Unverified") : null;
  if (!badge) return null;
  const confirmed = fact.evidence === "official" && fact.availability === "available";
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4 ${confirmed ? "bg-income/10 text-income" : "bg-card muted"}`}>{badge}</span>;
}

export function OnlineGoldDetails({ platform, locale }: { platform: OnlineGoldPlatform; locale: Locale }) {
  const fa = locale === "fa";
  const reviewed = new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(PLATFORM_REVIEW_DATE + "T12:00:00Z"));
  return <div dir={fa ? "rtl" : "ltr"} className="space-y-3 px-1 pt-3">
    {groups.map(group => <section key={group.en} aria-label={group[locale]} className="rounded-xl bg-bg p-3">
      <h3 className="mb-1 text-[13px] font-bold">{group[locale]}</h3>
      <dl className="divide-y divide-line">
        {group.fields.map(key => {
          const fact = platform.facts[key];
          return <div key={key} data-platform-field={key} className={`min-w-0 py-2.5 last:pb-0 ${group.stacked ? "space-y-1" : "grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] items-start gap-2"}`}>
            <dt className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
              <span>{platformFields[key][locale]}</span>
              {group.stacked ? <FactBadge fact={fact} locale={locale} /> : null}
            </dt>
            <dd className={`min-w-0 space-y-1 text-xs leading-5 ${group.stacked ? "" : "text-end"}`}>
              <p className={`break-words ${fact.evidence === "unknown" ? "muted" : "font-semibold"}`}>{fact.value[locale]}</p>
              <div className={`flex flex-wrap items-center gap-1.5 ${group.stacked ? "" : "justify-end"}`}>
                {!group.stacked ? <FactBadge fact={fact} locale={locale} /> : null}
                {fact.source ? <a href={fact.source.href} target="_blank" rel="noreferrer" className="muted text-[10px] underline underline-offset-2">{fact.source[locale]}</a> : null}
              </div>
            </dd>
          </div>;
        })}
      </dl>
    </section>)}
    <p className="muted text-[11px] leading-5">{fa ? "آخرین بررسی:" : "Last reviewed:"} {reviewed}. {fa ? "سقف‌ها و کارمزدها ممکن است با سطح حساب، روش پرداخت و زمان تغییر کنند. «تأیید نشده» به معنی نبود سرویس نیست؛ نرخ و شرایط نهایی را در سامانه بررسی کنید." : "Limits and fees can vary by account, payment method and time. Unverified does not mean unavailable; check final terms in the platform."}</p>
  </div>;
}
