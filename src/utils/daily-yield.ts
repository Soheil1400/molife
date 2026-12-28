/** Informational daily-yield investment plans based on the user's comparison guide.
 * Rates are announced effective annual rates and can change at any time. */
type Words = { fa: string; en: string };
const l = (fa: string, en: string): Words => ({ fa, en });

export type DailyYieldPlan = {
  id: string;
  name: Words;
  provider: Words;
  category: "fund" | "insurance";
  rateLabel: Words;
  /** Effective annual rate used for sorting (descending) and default simulation. */
  effectiveRate: number;
  structure: Words;
  depositRange: Words;
  depositShort: Words;
  withdrawal: Words;
  highlight: Words;
  badge: Words;
  logo?: string;
  domain?: string;
};

export const DAILY_YIELD_DEFAULT_PRINCIPAL = 100_000_000;

const RAW_DAILY_YIELD_PLANS: DailyYieldPlan[] = [
  {
    id: "farabi-labkhand",
    name: l("صندوق لبخند", "Labkhand Fund"),
    provider: l("کارگزاری فارابی", "Farabi Brokerage"),
    category: "fund",
    rateLabel: l("۴۲.۲٪", "42.2%"),
    effectiveRate: 42.2,
    structure: l("صندوق درآمد ثابت قابل معامله در بورس (ETF)", "Exchange-traded fixed-income fund (ETF)"),
    depositRange: l("حداقل حدود ۱۵۰ هزار تومان؛ بدون سقف واریز", "Min ~150K toman; no deposit cap"),
    depositShort: l("از ۱۵۰ هزار تومان", "From 150K toman"),
    withdrawal: l("فروش در ساعات بازار (شنبه تا چهارشنبه ۹ تا ۱۵)؛ واریز به حساب بانکی ۱ روز کاری بعد (بدون سقف)", "Sell during market hours (Sat–Wed 9–15); bank payout in 1 business day (no cap)"),
    highlight: l("سود تجمیعی روی قیمت واحد (نیاز به کد بورسی؛ بدون جریمه برداشت)", "Accrued in unit price (requires bourse code; no early-exit penalty)"),
    badge: l("صندوق ETF", "ETF Fund"),
    logo: "/brands/farabi.png",
  },
  {
    id: "charisma-fixed",
    name: l("طرح درآمد ثابت کاریزما", "Charisma Fixed-Income Plan"),
    provider: l("کاریزما", "Charisma"),
    category: "insurance",
    rateLabel: l("+۴۱.۵٪", "+41.5%"),
    effectiveRate: 41.5,
    structure: l("بیمه زندگی کاریزما", "Charisma life insurance"),
    depositRange: l("بدون محدودیت مبلغ (واریز ۲۴ ساعته)", "No amount limit (24/7 deposit)"),
    depositShort: l("بدون محدودیت", "No limit"),
    withdrawal: l("برداشت آنی از حساب کاریزما به بانک‌های منتخب تا ۱۰۰ میلیون تومان در هر درخواست (رایگان)", "Instant transfer to select banks up to 100M toman per request (free)"),
    highlight: l("تبدیل آنی به طرح طلا/نقره و امکان وام تا ۹۰٪ دارایی (سقف ۵۰۰ میلیون)", "Instant swap to gold/silver plans & loans up to 90% (500M cap)"),
    badge: l("بیمه زندگی", "Life Ins."),
    logo: "/brands/collateral/charisma.png",
  },
  {
    id: "agah-asoodeh",
    name: l("طرح آسوده و آگاه‌کارت", "Asoodeh & Agah Card"),
    provider: l("کارگزاری آگاه", "Agah Brokerage"),
    category: "fund",
    rateLabel: l("۳۹.۵٪ تا ۴۱.۵٪", "39.5%–41.5%"),
    effectiveRate: 41.5,
    structure: l("طرح سود به مانده کارگزاری آگاه / صندوق یاقوت", "Agah brokerage idle-cash plan / Yaghoot fund"),
    depositRange: l("بدون محدودیت خاص برای مانده حساب", "No specific limit on idle balance"),
    depositShort: l("بدون محدودیت", "No limit"),
    withdrawal: l("انتقال لحظه‌ای از طرح آسوده به آگاه‌کارت برای خرید و برداشت بانکی", "Instant transfer from Asoodeh to Agah Card for spending & ATM"),
    highlight: l("اتصال مستقیم به کارت بانکی شتابی (آگاه‌کارت)؛ یاقوت ۴۱.۵٪", "Direct Shetab bank card link (Agah Card); Yaghoot 41.5%"),
    badge: l("کارت بانکی", "Linked Card"),
    domain: "agah.com",
  },
  {
    id: "snapppay-wallet",
    name: l("کیف سرمایه‌گذاری اسنپ‌پی", "SnappPay Investment Wallet"),
    provider: l("اسنپ‌پی", "SnappPay"),
    category: "insurance",
    rateLabel: l("۴۱٪", "41%"),
    effectiveRate: 41,
    structure: l("بیمه عمر کارآفرین", "Karafarin life insurance"),
    depositRange: l("بدون حداقل و حداکثر برای سود (محدودیت واریز تابع درگاه آپ)", "No min/max for yield (gateway limits apply)"),
    depositShort: l("بدون حداقل", "No minimum"),
    withdrawal: l("برداشت به کیف پول اسنپ‌پی یا کارت بانکی به نام خود کاربر (بدون کارمزد)", "Withdraw to SnappPay wallet or own bank card (free)"),
    highlight: l("واریز سود به‌صورت روزانه به موجودی کیف", "Daily profit credited straight to wallet balance"),
    badge: l("بیمه عمر", "Life Ins."),
    logo: "/brands/snapp-pay.svg",
  },
  {
    id: "digipay-wealth",
    name: l("کیف ثروت دیجی‌پی", "Digipay Wealth Wallet"),
    provider: l("دیجی‌پی", "Digipay"),
    category: "insurance",
    rateLabel: l("۳۸٪", "38%"),
    effectiveRate: 38,
    structure: l("بیمه زندگی کاریزما (تحت نظارت بیمه مرکزی)", "Charisma life insurance (Central Insurance supervised)"),
    depositRange: l("حداقل ۱ میلیون تومان؛ بدون سقف واریز", "Min 1M toman; no deposit cap"),
    depositShort: l("از ۱ میلیون تومان", "From 1M toman"),
    withdrawal: l("بدون سقف برداشت؛ تسویه حداکثر ظرف ۱ روز کاری به شبا", "No withdrawal cap; SHEBA settlement in up to 1 business day"),
    highlight: l("امکان دریافت اعتبار خرید ۴ قسطه بدون کارمزد تا ۱۵۰٪ سرمایه", "Eligible for 0%-fee 4-installment credit up to 150% of balance"),
    badge: l("بیمه زندگی", "Life Ins."),
    logo: "/brands/digipay.svg",
  },
  {
    id: "azki-sarmayeh",
    name: l("ازکی‌سرمایه", "Azki Sarmayeh"),
    provider: l("حساب پس‌انداز و صندوق‌ها", "Savings & Funds"),
    category: "fund",
    rateLabel: l("تا ۳۵٪", "Up to 35%"),
    effectiveRate: 35,
    structure: l("صندوق‌های درآمد ثابت با مجوز بورس", "SEO-licensed fixed-income funds"),
    depositRange: l("مبالغ خرد و کلان آنلاین", "Small and large online deposits"),
    depositShort: l("خرد و کلان", "Flexible"),
    withdrawal: l("بدون کارمزد و جریمه برداشت؛ تسویه در چرخه‌های بانکی", "No fee or early-exit penalty; bank cycle settlement"),
    highlight: l("امکان ترکیب سبد با طلا و طرح‌های تأمین مالی جمعی", "Mix portfolio with gold & crowdfunding plans"),
    badge: l("صندوق بورسی", "Fund"),
    domain: "azkisarmayeh.com",
  },
  {
    id: "farabi-nexo",
    name: l("نکسو کارت و صندوق هدیه", "Nexo Card & Hedyeh Fund"),
    provider: l("کارگزاری فارابی", "Farabi Brokerage"),
    category: "fund",
    rateLabel: l("۳۰٪ تا ۳۴.۵٪", "30%–34.5%"),
    effectiveRate: 34.5,
    structure: l("صندوق درآمد ثابت هدیه فارابی + بانک پاسارگاد", "Farabi Hedyeh fixed-income fund + Pasargad Bank"),
    depositRange: l("از ۱٬۰۰۰ تومان؛ بدون سقف واریز", "From 1,000 toman; no deposit cap"),
    depositShort: l("از ۱٬۰۰۰ تومان", "From 1,000 toman"),
    withdrawal: l("برداشت ۲۴ ساعته و آنی روی نکسو کارت بدون سقف (انتقال شتابی تابع سقف بانکی)", "24/7 instant spend on Nexo Card with no cap (Shetab limits apply)"),
    highlight: l("سرمایه‌گذاری خودکار موجودی کارت بانکی و نقدشوندگی لحظه‌ای", "Auto-invest idle card balance with instant liquidity"),
    badge: l("کارت بانکی", "Linked Card"),
    logo: "/brands/farabi.png",
  },
  {
    id: "mofid-hami",
    name: l("طرح حامی", "Hami Plan"),
    provider: l("کارگزاری مفید", "Mofid Brokerage"),
    category: "fund",
    rateLabel: l("۳۸.۹۹٪", "38.99%"),
    effectiveRate: 38.99,
    structure: l("صندوق درآمد ثابت حامی (زیر نظر سازمان بورس)", "Hami fixed-income fund (SEO supervised)"),
    depositRange: l("هر مبلغی در قدرت خرید کارگزاری (انتقال از مفیدکارت تا ۱۰۰ میلیون در روز)", "Any brokerage buying power (MofidCard transfer up to 100M/day)"),
    depositShort: l("بدون حداقل", "No minimum"),
    withdrawal: l("انتقال آنی به مفیدکارت تا ۲۰۰ میلیون در روز (۲۴ ساعته)؛ برداشت بانکی آنی تا سقف موجودی در ساعات کاری و تا ۴۰۰ میلیون در غیرکاری/تعطیلات", "Instant to MofidCard up to 200M/day (24/7); bank payout up to 400M off-hours"),
    highlight: l("سود در اولین روز کاری ماه بعد به قدرت خرید اضافه می‌شود", "Yield added to buying power on first business day of next month"),
    badge: l("صندوق بورسی", "Fund"),
    domain: "emofid.com",
  },
];

export const DAILY_YIELD_PLANS: readonly DailyYieldPlan[] = [...RAW_DAILY_YIELD_PLANS].sort(
  (a, b) => b.effectiveRate - a.effectiveRate,
);

export type SimulationRow = {
  key: "day" | "month1" | "month3" | "month6" | "month12";
  label: Words;
  simpleProfit: number;
  compoundProfit: number;
  compoundTotal: number;
};

export type YieldSimulation = {
  principal: number;
  effectiveAnnualRate: number;
  nominalAnnualRate: number;
  monthlyRate: number;
  rows: SimulationRow[];
  compoundBonus: number;
};

/** Converts effective annual rate (%) to monthly compounded rate and projects simple vs compound outcomes. */
export function simulateDailyYield(principal: number, effectiveAnnualRate: number): YieldSimulation {
  const safePrincipal = Number.isFinite(principal) && principal > 0 ? principal : DAILY_YIELD_DEFAULT_PRINCIPAL;
  const eff = Math.max(0, effectiveAnnualRate) / 100;
  const monthly = Math.pow(1 + eff, 1 / 12) - 1;
  const nominalAnnual = monthly * 12;

  const makeRow = (key: SimulationRow["key"], label: Words, months: number, isDay = false): SimulationRow => {
    if (isDay) {
      const dayProfit = Math.round((safePrincipal * monthly) / 30);
      return { key, label, simpleProfit: dayProfit, compoundProfit: dayProfit, compoundTotal: safePrincipal + dayProfit };
    }
    const simpleProfit = Math.round(safePrincipal * monthly * months);
    const compoundProfit = Math.round(safePrincipal * (Math.pow(1 + monthly, months) - 1));
    return { key, label, simpleProfit, compoundProfit, compoundTotal: safePrincipal + compoundProfit };
  };

  const rows: SimulationRow[] = [
    makeRow("day", l("روزانه", "Daily"), 0, true),
    makeRow("month1", l("۱ ماه", "1 month"), 1),
    makeRow("month3", l("۳ ماه", "3 months"), 3),
    makeRow("month6", l("۶ ماه", "6 months"), 6),
    makeRow("month12", l("سالانه", "Yearly"), 12),
  ];

  const yearRow = rows[rows.length - 1];
  return {
    principal: safePrincipal,
    effectiveAnnualRate,
    nominalAnnualRate: nominalAnnual * 100,
    monthlyRate: monthly * 100,
    rows,
    compoundBonus: Math.max(0, yearRow.compoundProfit - yearRow.simpleProfit),
  };
}
