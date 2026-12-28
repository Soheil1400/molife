"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Calculator, ChevronDown, ShieldCheck, Sparkles } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { Field } from "@/component/field";
import { HistoryDrawer } from "@/component/history-drawer";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import {
  DAILY_YIELD_DEFAULT_PRINCIPAL,
  DAILY_YIELD_PLANS,
  simulateDailyYield,
  type DailyYieldPlan,
} from "@/utils/daily-yield";
import { formatGrouped, formatInputAmount, formatPlainNumber, formatToman, parseAmount } from "@/utils/format";
import type { Locale } from "@/model/constants";

function CompanyLogo({ plan, locale }: { plan: DailyYieldPlan; locale: Locale }) {
  const [failed, setFailed] = useState(false);
  const src = plan.logo
    ? plan.logo
    : plan.domain
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(plan.domain)}&sz=128`
      : undefined;

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-10 w-10 object-contain p-0.5"
        />
      ) : (
        <span aria-hidden="true" className="text-base font-bold text-[#454b43]">
          {plan.provider[locale].slice(0, 1)}
        </span>
      )}
    </span>
  );
}

function GuideContent({ locale }: { locale: Locale }) {
  const fa = locale === "fa";
  return (
    <div className="space-y-2.5 text-xs leading-6 text-ink">
      <div className="rounded-2xl bg-bg p-3">
        <p className="font-bold">{fa ? "سود روزشمار چیست؟" : "What is daily yield?"}</p>
        <p className="muted mt-1">
          {fa
            ? "سود بر اساس مانده پایان هر روز محاسبه می‌شود (نه کمترین مانده ماه مثل بانک). هر چند روز پول بماند، دقیقاً سود همان روزها را می‌گیرید."
            : "Profit accrues on your end-of-day balance every day, not the lowest monthly balance."}
        </p>
      </div>

      <div className="rounded-2xl bg-bg p-3">
        <p className="font-bold">{fa ? "سود ساده در برابر مرکب (مؤثر سالانه)" : "Simple vs compound rate"}</p>
        <p className="muted mt-1">
          {fa
            ? "عدد تبلیغاتی (مثل ۴۲.۲٪ مؤثر سالانه) با فرض برداشت‌نکردن سود تا یک سال است. در حالت برداشت ماهانه (ساده)، سود دریافتی کمتر از نرخ مؤثر است."
            : "Headline effective rates assume profits stay invested for a full year to compound."}
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-bg p-3 text-center font-semibold">
        {fa
          ? "سود ساده = (مبلغ × نرخ اسمی × تعداد روز) ÷ ۳۶٬۵۰۰"
          : "Simple = (Principal × Nominal % × Days) ÷ 36,500"}
      </div>

      <ul className="muted list-disc space-y-1.5 rounded-2xl bg-bg p-3 ps-6">
        <li>{fa ? "صندوق‌های بورسی و بیمه‌نامه‌های عمر معاف از مالیات و بدون جریمه برداشت زودهنگام هستند." : "Tax-exempt with no early-withdrawal penalty."}</li>
        <li>{fa ? "واریز کارت بانکی تابع سقف شاپرک (معمولاً ۲۰۰ میلیون در روز) است؛ مبالغ بالاتر با شناسه/فیش." : "Card deposits follow Shaparak daily limits (~200M)."}</li>
        <li>{fa ? "در کارت‌های متصل (مفیدکارت / آگاه‌کارت)، پول فقط تا زمانی که داخل صندوق است سود می‌گیرد." : "Linked cards earn yield only while funds remain in the fund."}</li>
      </ul>
    </div>
  );
}

function SimulatorContent({ plan, locale }: { plan: DailyYieldPlan; locale: Locale }) {
  const fa = locale === "fa";
  const [amountInput, setAmountInput] = useState(() =>
    formatInputAmount(String(DAILY_YIELD_DEFAULT_PRINCIPAL), locale),
  );
  const parsed = parseAmount(amountInput);
  const principal = parsed > 0 ? parsed : DAILY_YIELD_DEFAULT_PRINCIPAL;
  const simulation = useMemo(() => simulateDailyYield(principal, plan.effectiveRate), [plan, principal]);

  return (
    <div className="space-y-3">
      <Field
        label={fa ? "مبلغ سرمایه‌گذاری (تومان)" : "Investment amount (Toman)"}
        value={amountInput}
        inputMode="numeric"
        onChange={(value) => setAmountInput(formatInputAmount(value, locale))}
      />

      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-bg p-3 text-center text-xs">
        <div>
          <p className="muted text-[10px]">{fa ? "نرخ مؤثر سالانه" : "Effective / yr"}</p>
          <p className="mt-1 font-bold text-ink">{formatPlainNumber(simulation.effectiveAnnualRate, locale)}٪</p>
        </div>
        <div>
          <p className="muted text-[10px]">{fa ? "نرخ اسمی معادل" : "Nominal / yr"}</p>
          <p className="mt-1 font-bold text-ink">{formatPlainNumber(Number(simulation.nominalAnnualRate.toFixed(2)), locale)}٪</p>
        </div>
        <div>
          <p className="muted text-[10px]">{fa ? "نرخ ماهانه پایه" : "Monthly base"}</p>
          <p className="mt-1 font-bold text-ink">{formatPlainNumber(Number(simulation.monthlyRate.toFixed(3)), locale)}٪</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[340px] text-center text-[11px]">
          <thead className="bg-bg text-muted">
            <tr>
              <th className="px-1.5 py-2 text-start text-[10px] font-semibold">{fa ? "بازه زمانی" : "Period"}</th>
              <th className="px-1.5 py-2 text-[10px] font-semibold">{fa ? "ساده (برداشت)" : "Simple"}</th>
              <th className="px-1.5 py-2 text-[10px] font-semibold">{fa ? "مرکب (ماندن)" : "Compound"}</th>
              <th className="px-1.5 py-2 text-[10px] font-semibold">{fa ? "ارزش کل (مرکب)" : "Total"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {simulation.rows.map((row) => {
              const isYear = row.key === "month12";
              return (
                <tr key={row.key} className={isYear ? "bg-accent/10 font-bold" : "bg-card"}>
                  <td className="px-1.5 py-2 text-start text-[10px] text-ink">{row.label[locale]}</td>
                  <td className="px-1.5 py-2 text-[10px] tabular-nums text-ink">{formatGrouped(row.simpleProfit, locale)}</td>
                  <td className="px-1.5 py-2 text-[10px] tabular-nums text-ink">{formatGrouped(row.compoundProfit, locale)}</td>
                  <td className="px-1.5 py-2 text-[10px] tabular-nums text-ink">{formatGrouped(row.compoundTotal, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-accent/30 bg-accent/10 p-3 text-xs leading-5 text-ink">
        <p className="flex items-center gap-1.5 font-bold">
          <Sparkles size={14} aria-hidden="true" />
          {fa ? "نکته کلیدی سود مرکب" : "Compound interest edge"}
        </p>
        <p className="mt-1">
          {fa
            ? `اگر سود ماهانه را برداشت نکنید و در طرح باقی بماند، در پایان سال اول حدود ${formatToman(simulation.compoundBonus, locale)} سود بیشتری نسبت به برداشت ماهانه خواهید داشت.`
            : `Keeping profits invested for 12 months earns roughly ${formatToman(simulation.compoundBonus, locale)} more than withdrawing monthly.`}
        </p>
      </div>
      <p className="muted text-center text-[10px]">
        {fa ? "ارقام برآوردی هستند؛ نرخ واقعی در هر طرح می‌تواند متغیر باشد." : "Estimates only; actual plan rates may vary."}
      </p>
    </div>
  );
}

export function DailyYieldView() {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [simPlan, setSimPlan] = useState<DailyYieldPlan | null>(null);
  const [simVisible, setSimVisible] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const anyOpen = guideOpen || Boolean(simPlan);
    if (!anyOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const appScroll = document.querySelector<HTMLElement>(".app-scroll");
    const prevAppOverflow = appScroll?.style.overflow;
    document.body.style.overflow = "hidden";
    if (appScroll) appScroll.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (appScroll) appScroll.style.overflow = prevAppOverflow ?? "";
    };
  }, [guideOpen, simPlan]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  function openGuide() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setGuideOpen(true);
    requestAnimationFrame(() => setGuideVisible(true));
  }

  function closeGuide() {
    setGuideVisible(false);
    closeTimer.current = window.setTimeout(() => setGuideOpen(false), 280);
  }

  function openSim(plan: DailyYieldPlan) {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setSimPlan(plan);
    requestAnimationFrame(() => setSimVisible(true));
  }

  function closeSim() {
    setSimVisible(false);
    closeTimer.current = window.setTimeout(() => setSimPlan(null), 280);
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-ink">{fa ? "سود روزشمار" : "Daily Yield"}</h1>
        <BackButton href="/home" />
      </PageHeader>

      <button
        type="button"
        onClick={openGuide}
        className="card mb-3 flex w-full items-center gap-3 rounded-3xl border border-accent/30 bg-accent/10 p-3.5 text-start text-ink"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-ink">
          <BookOpen size={20} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{fa ? "راهنمای سود روزشمار" : "Daily yield guide"}</span>
          <span className="muted mt-0.5 block text-xs">
            {fa ? "خلاصه سود ساده، مرکب و قوانین مهم" : "Simple vs compound & key rules"}
          </span>
        </span>
      </button>

      <div className="mb-3 flex items-start gap-2 rounded-xl border border-line bg-card p-3 text-xs leading-5 text-muted">
        <ShieldCheck size={18} className="shrink-0" aria-hidden="true" />
        <p>
          {fa
            ? "نرخ‌های زیر بر اساس آخرین اعلام پلتفرم‌ها و متغیر هستند؛ مرتب‌شده از بیشترین سود مؤثر سالانه."
            : "Rates reflect announced effective annual yields and may vary. Sorted highest first."}
        </p>
      </div>

      <section className="space-y-3">
        {DAILY_YIELD_PLANS.map((plan) => {
          const isExpanded = expandedId === plan.id;
          return (
            <article key={plan.id} className="card rounded-3xl p-4 text-ink">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CompanyLogo plan={plan} locale={locale} />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-ink">{plan.name[locale]}</h2>
                    <p className="muted mt-0.5 truncate text-xs">{plan.provider[locale]}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-accent/20 px-2.5 py-1 text-[11px] font-semibold text-ink">
                  {plan.badge[locale]}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-line rounded-2xl bg-bg py-2.5 text-center">
                <div className="min-w-0 px-2">
                  <p className="muted text-[10px]">{fa ? "سود مؤثر سالانه" : "Effective rate"}</p>
                  <p className="mt-1 text-xs font-bold text-ink">{plan.rateLabel[locale]}</p>
                </div>
                <div className="min-w-0 px-2">
                  <p className="muted text-[10px]">{fa ? "حداقل واریز" : "Min deposit"}</p>
                  <p className="mt-1 text-xs font-semibold text-ink">{plan.depositShort[locale]}</p>
                </div>
                <div className="min-w-0 px-2">
                  <p className="muted text-[10px]">{fa ? "نوع طرح" : "Type"}</p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {plan.category === "fund" ? (fa ? "صندوق بورسی" : "Fund") : fa ? "بیمه عمر" : "Insurance"}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-lg bg-bg px-2.5 py-1 text-[11px] text-ink">{plan.highlight[locale]}</span>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`daily-yield-${plan.id}`}
                  onClick={() => setExpandedId(isExpanded ? null : plan.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2.5 text-start"
                >
                  <span className="text-sm font-semibold text-ink">{fa ? "توضیحات تکمیلی" : "More details"}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`muted shrink-0 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div id={`daily-yield-${plan.id}`} className="overflow-hidden" inert={!isExpanded ? true : undefined}>
                    <div className="mt-2 space-y-2 rounded-2xl border border-line bg-bg p-3 text-xs leading-6">
                      <dl className="space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <dt className="muted shrink-0">{fa ? "پشتوانه و ساختار" : "Structure"}</dt>
                          <dd className="min-w-0 text-end leading-5 text-ink">{plan.structure[locale]}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="muted shrink-0">{fa ? "حداقل و سقف واریز" : "Deposit limits"}</dt>
                          <dd className="min-w-0 text-end leading-5 text-ink">{plan.depositRange[locale]}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="muted shrink-0">{fa ? "برداشت و تسویه" : "Withdrawal"}</dt>
                          <dd className="min-w-0 text-end leading-5 text-ink">{plan.withdrawal[locale]}</dd>
                        </div>
                      </dl>
                      <p className="border-t border-line pt-2 text-ink">{plan.highlight[locale]}</p>
                      <button
                        type="button"
                        onClick={() => openSim(plan)}
                        className="accent-btn flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
                      >
                        <Calculator size={15} aria-hidden="true" />
                        {fa ? "شبیه‌ساز عددی (۱۰۰ میلیون)" : "100M simulator"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {guideOpen ? (
        <HistoryDrawer
          visible={guideVisible}
          title={fa ? "راهنمای سود روزشمار" : "Daily yield guide"}
          subtitle={fa ? "خلاصه سود ساده، مرکب و قوانین" : "Summary of rules & formulas"}
          empty={false}
          dict={dict}
          maxHeightClass="max-h-[500px]"
          onClose={closeGuide}
        >
          <GuideContent locale={locale} />
        </HistoryDrawer>
      ) : null}

      {simPlan ? (
        <HistoryDrawer
          visible={simVisible}
          title={fa ? `شبیه‌ساز عددی ${simPlan.name.fa}` : `${simPlan.name.en} simulator`}
          subtitle={
            fa
              ? `نرخ مؤثر سالانه ${simPlan.rateLabel.fa}`
              : `Effective annual rate ${simPlan.rateLabel.en}`
          }
          empty={false}
          dict={dict}
          onClose={closeSim}
        >
          <SimulatorContent key={simPlan.id} plan={simPlan} locale={locale} />
        </HistoryDrawer>
      ) : null}
    </main>
  );
}
