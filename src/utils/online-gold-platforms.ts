import type { Locale } from "@/model/constants";

export type PlatformSource = { href: string; fa: string; en: string };
type Localized = Record<Locale, string>;
type Evidence = "official" | "reported" | "previous" | "unknown";
type Availability = "available" | "unavailable" | "unknown";
export type PlatformFact = {
  value: Localized;
  evidence: Evidence;
  source?: PlatformSource;
  availability?: Availability;
};
export const platformFields = {
  loan: { fa: "وام نقدی با وثیقه طلا", en: "Gold-backed cash loan" },
  credit: { fa: "اعتبار خرید کالا", en: "Shopping credit" },
  installments: { fa: "خرید قسطی طلا", en: "Gold installments" },
  physical: { fa: "تحویل فیزیکی", en: "Physical delivery" },
  gift: { fa: "کارت هدیه", en: "Gift card" },
  buyFee: { fa: "کارمزد خرید", en: "Buy fee" },
  sellFee: { fa: "کارمزد فروش", en: "Sell fee" },
  settlement: { fa: "زمان تسویه بانکی", en: "Bank settlement time" },
  withdrawal: { fa: "سقف برداشت روزانه", en: "Daily withdrawal limit" },
  deposit: { fa: "سقف واریز", en: "Deposit limit" },
} as const;
export type PlatformField = keyof typeof platformFields;
type Facts = Record<PlatformField, PlatformFact>;
export type OnlineGoldPlatform = {
  metal?: "gold" | "silver";
  facts: Facts;
  fa: string[];
  en: string[];
  sources: PlatformSource[];
};
export const PLATFORM_REVIEW_DATE = "2026-12-28";

const source = (href: string, fa: string, en: string): PlatformSource => ({ href, fa, en });
const fact = (fa: string, en: string, source: PlatformSource, evidence: Evidence = "official", availability?: Availability): PlatformFact =>
  ({ value: { fa, en }, source, evidence, availability });
const yes = (fa: string, en: string, source: PlatformSource, evidence: Evidence = "official") =>
  fact(fa, en, source, evidence, "available");
const unknown = (feature = false): PlatformFact => ({
  value: { fa: "تأیید نشده", en: "Not verified" }, evidence: "unknown", ...(feature ? { availability: "unknown" as const } : {}),
});
const wallLoan = source("https://wallgold.ir/buy/instant-gold-loan/", "وام فوری", "Instant loan");
const wallInstall = source("https://wallgold.ir/buy/gold-installments/", "خرید اقساطی", "Installment terms");
const wallTara = source("https://www.linkedin.com/posts/tara360_%D8%AA%D8%A7-%DB%B1%DB%B5%DB%B0-%D9%85%DB%8C%D9%84%DB%8C%D9%88%D9%86-%D8%A7%D8%B9%D8%AA%D8%A8%D8%A7%D8%B1-%D9%81%D9%88%D8%B1%DB%8C-%D8%AA%D8%A7%D8%B1%D8%A7-activity-7386993542092443648-q_G-", "اعلام تارا", "Tara announcement");
const wallFees = source("https://www.tgju.org/gold-platforms/15/%D9%88%D8%A7%D9%84-%DA%AF%D9%84%D8%AF", "شبکه طلا و ارز", "TGJU");
const withdrawalReport = source("https://bineshino.com/post/cdbtro/", "گزارش سقف برداشت آذر", "December withdrawal report");
const wallLimits = source("https://wallgold.ir/landing/heartbeat/", "تابلوی وضعیت (۳ دی ۱۴۰۵)", "Status dashboard (24 Dec 2026)");
const wallGift = source("https://wallgold.ir/app/gift-card", "کارت هدیه وال‌گلد", "WallGold gift card");
const daric = source("https://zarscope.com/platforms/daric", "بررسی زر اسکوپ", "Zarscope review");
const daricBank = source("https://iranbroker.com/gold-platform/daric/review", "بررسی ایران بروکر", "IranBroker review");
const melli = source("https://melligold.com/", "ملّی‌گلد", "MelliGold");
const melliInstall = source("https://melligold.com/installment", "شرایط خرید قسطی", "Installment terms");
const melliLoan = source("https://www.agah.news/news/281600/detail", "خبرگزاری آگاه", "Agah report");
const melliLimits = source("https://chartiran.com/meligold/", "بررسی چارت ایران", "ChartIran review");
const milli = source("https://milli.gold/", "میلی", "Milli");
const milliLimits = source("https://milli.gold/main/transaction-limits/", "سقف تراکنش‌ها", "Transaction limits");
const milliFees = source("https://milli.gold/main/commision/", "جدول کارمزد", "Fee table");
const milliInstall = source("https://milli.gold/main/installment-buy/", "خرید قسطی میلی", "Milli installments");
const milliTerms = source("https://milli.gold/main/terms/", "قوانین میلی", "Milli terms");
const digi = source("https://www.digikala.com/wealth/landing/digital-gold/", "راهنمای طلای دیجیتال", "Digital gold guide");
const digiPayment = source("https://iranrebate.com/gold-platform/digikala/", "بررسی روش پرداخت", "Payment-method review");
const digiFees = source("https://www.tgju.org/gold-platforms/56/%D8%AF%DB%8C%D8%AC%DB%8C%E2%80%8C%DA%A9%D8%A7%D9%84%D8%A7", "شبکه طلا و ارز", "TGJU");
const zar = source("https://zarscope.com/platforms/zarpin", "بررسی زر اسکوپ", "Zarscope review");
const tal = source("https://talasea.ir/", "طلاسی", "Talasea");
const talLoan = source("https://talasea.ir/loan", "وام خرید کالا", "Shopping credit");
const talInstall = source("https://talasea.ir/credit", "خرید قسطی طلا", "Gold installments");
const talGift = source("https://talasea.ir/gift-card", "کارت هدیه سازمانی", "Corporate gift card");
const talFees = source("https://www.tgju.org/gold-platforms/10/%D8%B7%D9%84%D8%A7%D8%B3%DB%8C", "شبکه طلا و ارز", "TGJU");
const talWithdrawal = source("https://t.me/s/talasea_mag", "اطلاعیه طلاسی", "Talasea announcement");
const talData = source("https://api.talasea.ir/api/market/getGoldPrice", "داده پیشین بازار", "Previous market feed");
const tab = source("https://tabdeal.org/digital-gold", "راهنمای طلای دیجیتال", "Digital gold guide");
const tabTerms = source("https://tabdeal.org/termsconditions", "قوانین تبدیل", "Tabdeal terms");
const tabWithdrawal = source("https://smartfxac.com/exchange/%D8%B5%D8%B1%D8%A7%D9%81%DB%8C-%D8%AA%D8%A8%D8%AF%DB%8C%D9%84/deposit-withdrawal/", "بررسی سقف کیف پول تبدیل", "Tabdeal wallet limits review");
const tabLimits = source("https://fxpay.co/exchanges/tabdeal/", "بررسی صرافی", "Exchange review");

// Values describe the named product rather than a universal entitlement.
// Unknown is intentionally distinct from unavailable; never infer a negative from silence.
const data: Record<string, Facts> = {
  wallgold: {
    loan: yes("فوری: ۵ تا ۱۰۰ میلیون تومان (پرسش‌های متداول، ۳۱ روز)؛ طرح بانکی تا ۳۰۰ میلیون تومان. سقف فعال را بررسی کنید.", "Instant: 5–100M toman (FAQ, 31 days); bank scheme up to 300M toman. Verify active limit.", wallLoan),
    credit: yes("تارا تا ۱۵۰ میلیون تومان؛ کف تأیید نشده", "Tara up to 150M toman; minimum unverified", wallTara),
    installments: yes("۱۰ تا ۴۰۰ میلیون تومان طبق صفحه اختصاصی", "10–400M toman per dedicated page", wallInstall),
    physical: yes("شمش؛ هزینه تحویل گزارش‌شده ۳٫۳ تا ۸٫۵٪، بسته به محصول", "Bars; reported delivery fee 3.3–8.5%, product dependent", wallFees, "reported"),
    gift: yes("کارت هدیه طلا", "Gold gift card", wallGift),
    buyFee: fact("۰٫۵٪", "0.5%", wallFees, "reported"),
    sellFee: fact("۰٫۵٪ برای بیش از ۴۰۰ میلی‌گرم", "0.5% above 400 mg", wallFees, "reported"),
    settlement: unknown(),
    withdrawal: fact("۴۰۰ میلیون تومان (۳ دی ۱۴۰۵؛ سقف جاری را بررسی کنید)", "400M toman (24 Dec 2026; check current limit)", wallLimits, "previous"),
    deposit: fact("۴۰۰ میلیون تومان در روز (۳ دی ۱۴۰۵)", "400M toman/day (24 Dec 2026)", wallLimits, "previous"),
  },
  daric: {
    loan: yes("ونسی: ۵ تا ۳۰۰ میلیون تومان؛ نیازمند وثیقه", "Vency: 5–300M toman; secured", daric, "reported"),
    credit: yes("زرین‌پلاس ۱۰ تا ۲۰۰؛ دیجی‌پی ۱۰ تا ۱۰۰ میلیون تومان؛ تا ۷۰٪ وثیقه", "ZarinPlus 10–200M; DigiPay 10–100M toman; up to 70% of collateral", daric, "reported"),
    installments: yes("زرین‌پلاس ۲۰ تا ۲۰۰؛ الوند ۱ تا ۳۰۰ میلیون تومان؛ سقف وامی‌پی تأیید نشده", "ZarinPlus 20–200M; Alvand 1–300M toman; VamiPay cap unverified", daric, "reported"),
    physical: yes("شمش حضوری؛ حداقل وزن و هزینه وابسته به محصول", "In-person bars; minimum weight and cost vary by product", daric, "reported"),
    gift: yes("از ۱۰ سوت؛ سقف صدور روزانه ۳ گرم", "From 10 mg; daily issuance cap 3 g", daric, "reported"),
    buyFee: fact("۰٫۵٪", "0.5%", daric, "reported"),
    sellFee: fact("۰٫۵٪", "0.5%", daric, "reported"),
    settlement: fact("آنی در بانک‌های منتخب؛ سایر بانک‌ها پایا", "Instant for selected banks; otherwise Paya", daric, "reported"),
    withdrawal: fact("وابسته به سطح؛ گزارش آذر ۱۵۰ میلیون تا ۲٫۵ میلیارد تومان؛ ارقام منابع متفاوت‌اند", "Account-tier dependent; December report 150M–2.5B toman; sources disagree", withdrawalReport, "reported"),
    deposit: fact("درگاه تا ۲۰۰ میلیون تومان در شبانه‌روز طبق بررسی؛ سقف حساب ممکن است متفاوت باشد", "Gateway up to 200M toman/day per review; account limit may differ", daricBank, "reported"),
  },
  melligold: {
    loan: yes("تا ۲۰۰ میلیون تومان و ۷۰٪ ارزش وثیقه طبق گزارش؛ کف جاری تأیید نشده", "Reported up to 200M toman and 70% of collateral; current minimum unverified", melliLoan, "reported"),
    credit: unknown(true),
    installments: yes("۱۰ تا ۴۰۰ میلیون تومان برای هر اعتبار؛ مجموع اعلامی تا ۱ میلیارد تومان", "10–400M toman per facility; advertised combined cap 1B", melliInstall),
    physical: yes("تحویل فیزیکی؛ هزینه و حداقل وزن در زمان سفارش", "Physical delivery; fee and minimum weight at order time", melli),
    gift: unknown(true),
    buyFee: fact("۰٫۵٪ + هزینه نگهداری ۲٬۰۰۰ تومان برای هر گرم در هر خرید", "0.5% + 2,000 toman/g storage charge per purchase", melli),
    sellFee: fact("۰٫۵٪", "0.5%", melli),
    settlement: unknown(),
    withdrawal: fact("۲۰ میلیارد تومان؛ سقف اعلامی سایت، مشروط به شرایط حساب", "20B toman advertised; subject to account terms", melli),
    deposit: fact("درگاه تا ۴۰۰ میلیون تومان در روز طبق گزارش", "Gateway up to 400M toman/day per report", melliLimits, "reported"),
  },
  milli: {
    loan: unknown(true),
    credit: yes("تا ۱۵۰ میلیون تومان با پشتوانه طلا؛ کف تأیید نشده", "Gold-backed up to 150M toman; minimum unverified", milli),
    installments: yes("۱۰ تا ۳۰۰ میلیون تومان؛ ۶ تا ۳۶ ماه طبق صفحه اختصاصی", "10–300M toman; 6–36 months per dedicated page", milliInstall),
    physical: yes("از ۵ گرم، مضرب ۵ گرم؛ کارمزد تحویل ۳٪ (حداقل ۱۵۰ میلی)", "From 5 g, in 5 g multiples; delivery fee 3% (minimum 150 mg)", milliFees),
    gift: yes("کارت هدیه با موجودی طلا", "Gold-balance gift card", milli),
    buyFee: fact("۰٫۵٪؛ حداقل ۱ میلی", "0.5%; minimum 1 mg", milliFees),
    sellFee: fact("۰٫۵٪؛ حداقل ۱ میلی", "0.5%; minimum 1 mg", milliFees),
    settlement: fact("برداشت آنی در شرایط مجاز؛ انتقال تا ۳ روز کاری پس از استعلام حساب", "Instant where eligible; transfer up to 3 business days after account verification", milliTerms),
    withdrawal: fact("۵۰ میلیون تومان در روز (حساب حقیقی؛ برداشت آنی نیز ۵۰ میلیون)", "50M toman/day (personal account; instant cap also 50M)", milliLimits),
    deposit: fact("۲۰۰ میلیون تومان روزانه (حساب حقیقی)", "200M toman/day (personal account)", milliLimits),
  },
  digikala: {
    loan: fact("تسهیلات با وثیقه تا ۱ میلیارد تومان اعلام شده؛ نقدی بودن و کف تأیید نشده", "Gold-backed financing up to 1B toman announced; cash payout and minimum unverified", digi, "official", "unknown"),
    credit: unknown(true),
    installments: yes("پرداخت اقساطی فعال؛ کف و سقف اعتبار در زمان سفارش", "Installment payment offered; credit limits at checkout", digi),
    physical: yes("شمش از ۵ گرم و مضرب ۵ گرم", "Bars from 5 g, in 5 g multiples", digi),
    gift: fact("پذیرش کارت هدیه دیجی‌کالا برای خرید؛ صدور کارت طلایی مستقل تأیید نشده", "Accepts Digikala gift cards; separate gold gift-card issuance unverified", digi, "official", "unknown"),
    buyFee: fact("گزارش: نقدی ۱٪، اقساطی ۵٪؛ نرخ ثابت نیست", "Reported: online 1%, installments 5%; not fixed", digiFees, "reported"),
    sellFee: fact("گزارش: ۱٫۵٪؛ نرخ ثابت نیست", "Reported: 1.5%; not fixed", digiFees, "reported"),
    settlement: fact("بسته به روش تسویه (کیف پول یا حساب بانکی)", "Depends on payout method (wallet or bank)", digi),
    withdrawal: fact("معادل ۴۰ گرم طلا در روز طبق گزارش آذر؛ سقف روز جاری تأیید نشده", "Value of 40 g of gold/day per December report; current limit unverified", withdrawalReport, "reported"),
    deposit: fact("پرداخت آنلاین تا ۴۰۰ میلیون تومان طبق گزارش؛ سقف واریز کیف پول تأیید نشده", "Online payment up to 400M toman reported; wallet deposit limit unverified", digiPayment, "reported"),
  },
  zarpin: {
    loan: unknown(true),
    credit: unknown(true),
    installments: unknown(true),
    physical: yes("شمش حضوری؛ وزن‌های ۰٫۵ تا ۱۰ گرم گزارش شده، حداقل کل سفارش متفاوت است", "In-person bars; 0.5–10 g sizes reported, total minimum may differ", zar, "reported"),
    gift: unknown(true),
    buyFee: fact("۰٫۵٪؛ حداقل کارمزد ممکن است اعمال شود", "0.5%; minimum fee may apply", zar, "reported"),
    sellFee: fact("۰٫۵٪؛ حداقل کارمزد ممکن است اعمال شود", "0.5%; minimum fee may apply", zar, "reported"),
    settlement: fact("تا ۳ روز کاری، پایا یا ساتنا", "Up to 3 business days, Paya or Satna", zar, "reported"),
    withdrawal: fact("۲۰۰ میلیون تومان در روز", "200M toman/day", zar, "reported"),
    deposit: fact("درگاه آنلاین تا ۴۰۰ میلیون تومان؛ دوره سقف تأیید نشده", "Online gateway up to 400M toman; limit period unverified", zar, "reported"),
  },
  talasea: {
    loan: unknown(true),
    credit: yes("تا ۱۵۰ میلیون تومان با وثیقه؛ ونسی، کاریزما و دیجی‌پی؛ کف تأیید نشده", "Gold-backed up to 150M toman; Vency, Charisma, DigiPay; minimum unverified", talLoan),
    installments: yes("تا ۳۰۰ میلیون تومان (عنوان طرح)؛ کف و سقف هر تأمین‌کننده در محاسبه‌گر", "Up to 300M toman (plan headline); provider-specific limits in calculator", talInstall),
    physical: yes("شمش و سکه پارسیان؛ هزینه طبق سفارش", "Bars and Parsian coins; order-specific fees", tal),
    gift: yes("کارت هدیه سازمانی", "Corporate gift card", talGift),
    buyFee: fact("۱٪ طبق گزارش؛ تعرفه فعال را بررسی کنید", "1% reported; verify active fee", talFees, "reported"),
    sellFee: fact("۱٪ طبق گزارش؛ تعرفه فعال را بررسی کنید", "1% reported; verify active fee", talFees, "reported"),
    settlement: unknown(),
    withdrawal: fact("۱۰۰ میلیارد تومان طبق اطلاعیه جدید آذر ۱۴۰۵", "100B toman per new December 2026 announcement", talWithdrawal),
    deposit: fact("۴۰۰ میلیون تومان در داده پیشین؛ دوره سقف تأیید نشده", "400M toman in previous feed; limit period unverified", talData, "previous"),
  },
  tabdeal: {
    loan: unknown(true),
    credit: unknown(true),
    installments: unknown(true),
    physical: unknown(true),
    gift: unknown(true),
    buyFee: fact("صفر٪؛ اختلاف نرخ خرید و فروش را بررسی کنید", "0%; check buy/sell spread", tab),
    sellFee: fact("صفر٪؛ اختلاف نرخ خرید و فروش را بررسی کنید", "0%; check buy/sell spread", tab),
    settlement: fact("ارسال دستور برداشت ریالی از طریق پایا تا یک روز کاری", "Fiat withdrawal instruction sent via Paya within one business day", tabTerms),
    withdrawal: fact("کیف پول صرافی: سطح اول ۱ میلیارد تومان؛ سطوح بالاتر تا ۵۰ میلیارد در روز طبق گزارش. سقف ویژه طلا تأیید نشده", "Exchange wallet: tier one 1B toman; higher tiers up to 50B/day per report. Gold-specific cap unverified", tabWithdrawal, "reported"),
    deposit: fact("درگاه معمولاً ۲۵ میلیون تومان روزانه طبق گزارش صرافی؛ واریز شناسه‌دار سقف جداگانه دارد", "Gateway typically 25M toman/day per exchange review; identified bank transfers have separate limits", tabLimits, "reported"),
  },
};

const summaryGroups: PlatformField[][] = [
  ["loan", "credit", "installments"], ["physical", "gift"], ["buyFee", "sellFee"], ["settlement", "withdrawal", "deposit"],
];
function summary(facts: Facts, locale: Locale) {
  return summaryGroups.map(group => group.map(key => `${platformFields[key][locale]}: ${facts[key].value[locale]}`).join(" · "));
}
export function onlineGoldPlatform(id: string): OnlineGoldPlatform | undefined {
  if (!Object.hasOwn(data, id)) return undefined;
  const facts = data[id];
  const sources = [...new Map(Object.values(facts).flatMap(f => f.source ? [[f.source.href, f.source] as const] : [])).values()];
  return { facts, fa: summary(facts, "fa"), en: summary(facts, "en"), sources };
}
