/** Public, informational catalog. Limits are announced, never guaranteed offers.
 * Unknown terms remain absent; user-document terms are explicitly marked. */
type Words = { fa: string; en: string };
const l = (fa: string, en: string): Words => ({ fa, en });
export const COLLATERAL_CATEGORIES = {
  gold: l("طلا", "Gold"),
  silver: l("نقره", "Silver"),
  crypto: l("تتر و رمزارز", "USDT and crypto"),
} as const;
export type CollateralCategory = keyof typeof COLLATERAL_CATEGORIES;
export const COLLATERAL_KEYS = Object.keys(COLLATERAL_CATEGORIES) as CollateralCategory[];
type Brand = { name: Words; logo?: string; domain?: string };
export const COLLATERAL_BRANDS = {
  charisma: { name: l("کاریزما", "Charisma"), logo: "/brands/collateral/charisma.png" },
  wallgold: { name: l("وال‌گلد", "Wallgold"), logo: "/brands/wallgold.svg" },
  daric: { name: l("داریک", "Daric"), logo: "/brands/daric.png" },
  melligold: { name: l("ملی‌گلد", "Melligold"), logo: "/brands/melligold.png" },
  bitpin: { name: l("بیت‌پین", "Bitpin"), logo: "/brands/collateral/bitpin.png" },
  vency: { name: l("ونسی", "Vency"), logo: "/brands/collateral/vency.png" },
  nobitex: { name: l("نوبیتکس", "Nobitex"), logo: "/brands/collateral/nobitex.png" },
  aban: { name: l("آبان‌تتر", "AbanTether"), logo: "/brands/collateral/aban.png" },
  bit24: { name: l("بیت۲۴", "Bit24"), logo: "/brands/collateral/bit24.png" },
} satisfies Record<string, Brand>;
export type CollateralBrandId = keyof typeof COLLATERAL_BRANDS;
export type CollateralOffer = {
  id: string;
  brand: CollateralBrandId;
  categories: CollateralCategory[];
  name: Words;
  kind: "cash" | "purchase" | "crypto" | "mixed";
  amount?: Words;
  rate?: Words;
  term?: Words;
  ltv?: Words;
  fees?: Words;
  collateral?: Words;
  notes: Words;
  evidence: "provider" | "report" | "document";
  source?: string;
};
const mil = (n: string, en: string) => l(n + " میلیون تومان", en + "M toman");
const yearly23 = l("۲۳٪ سالانه", "23% yearly");
const reviewFees = l("طبق شبیه‌ساز و قرارداد طرح", "See the current quote and agreement");
const noGuarantee = l("بدون چک یا ضامن طبق اعلام پلتفرم؛ شرایط قرارداد و فروش وثیقه را بررسی کنید.", "Provider advertises no cheque or guarantor; review agreement and liquidation terms.");
export const COLLATERAL_OFFERS: readonly CollateralOffer[] = [
  { id: "charisma-metal", brand: "charisma", categories: ["gold", "silver"], name: l("کاریزماوام؛ طلا و نقره", "Metal-backed loan"), kind: "cash", amount: mil("تا ۱۰۰", "Up to 100"), rate: yearly23, term: l("۳، ۶، ۹ یا ۱۲ ماه", "3, 6, 9 or 12 months"), ltv: l("۶۰٪ ارزش دارایی", "60% of asset value"), fees: reviewFees, collateral: l("طرح طلا یا نقره کاریزما", "Charisma gold or silver plan"), notes: noGuarantee, evidence: "provider", source: "https://t.me/s/charismaholding?before=12345" },
  { id: "wallgold-cash", brand: "wallgold", categories: ["gold"], name: l("وام نقدی با پشتوانه طلا", "Gold-backed cash loan"), kind: "cash", amount: mil("تا ۳۰۰", "Up to 300"), rate: yearly23, term: l("تا ۱۲ ماه", "Up to 12 months"), ltv: l("۶۵٪ تا ۷۰٪ ارزش روز طلا", "65–70% of gold value"), collateral: l("طلای دیجیتال کیف پول وال‌گلد", "Wallgold digital gold"), fees: reviewFees, notes: l("جزئیات طرح‌های بانکی از جمله های‌بانک در اپلیکیشن متفاوت است؛ در سررسید عدم پرداخت، معادل بدهی تسویه خودکار می‌شود.", "Partner-bank terms vary; unpaid dues may be auto-settled from pledged gold."), evidence: "provider", source: "https://t.me/s/wallgold_ir" },
  { id: "daric-loan", brand: "daric", categories: ["gold"], name: l("وام داریک", "Daric loan"), kind: "cash", amount: mil("تا ۲۰۰", "Up to 200"), rate: yearly23, term: l("۱ تا ۲۴ ماه", "1–24 months"), ltv: l("۶۵٪ تا ۷۰٪ ارزش روز طلا", "65–70% of gold value"), collateral: l("طلای دیجیتال داریک", "Daric digital gold"), fees: reviewFees, notes: l("سقف ۲۰۰ میلیون در اطلاعیه داریک آمده است؛ شرایط طرح ونسی و هزینه عملیات قسط اول در قرارداد مشخص می‌شود.", "Daric announced the 200M cap; Vency terms and first-installment operation fee apply per contract."), evidence: "provider", source: "https://t.me/s/daric_market?before=1824" },
  { id: "melligold", brand: "melligold", categories: ["gold"], name: l("وام آنی نقدی", "Instant cash loan"), kind: "cash", amount: mil("تا ۲۰۰", "Up to 200"), rate: l("حدود ۶٪ ماهانه", "Approx. 6% monthly"), term: l("۳۰ روز", "30 days"), ltv: l("تا ۷۰٪ ارزش طلا", "Up to 70% of gold value"), collateral: l("طلای دیجیتال حساب ملی‌گلد", "Melligold digital gold"), fees: reviewFees, notes: l("بر اساس گزارش مقایسه سرویس؛ سقف روز درخواست باید بررسی شود. با «میلی» اشتباه نشود.", "Public comparison report; confirm current cap. Distinct from Milli."), evidence: "report", source: "https://www.agah.news/news/281600/detail" },
  { id: "bitpin-blue", brand: "bitpin", categories: ["crypto"], name: l("بیت‌لون؛ وام نقدی", "Bitloan cash"), kind: "cash", amount: mil("تا ۳۰۰", "Up to 300"), rate: yearly23, term: l("تا ۱۸ ماه", "Up to 18 months"), ltv: l("۴۰٪ تا ۷۵٪ بسته به رمزارز", "40–75% depending on token"), collateral: l("رمزارزهای پشتیبانی‌شده بیت‌پین", "Supported Bitpin crypto"), fees: reviewFees, notes: l("سقف اعلامی بیت‌پین ۳۰۰ میلیون است؛ واریز از طریق بلوبانک و با هزینه عملیات قسط اول. نسبت وثیقه و اقساط نهایی از شبیه‌ساز استعلام شوند.", "Bitpin announced up to 300M via Blu with first-installment operation fee. Verify collateral and schedule."), evidence: "provider", source: "https://t.me/s/bitpin?before=2046" },
  { id: "vency-cash", brand: "vency", categories: ["crypto"], name: l("وام نقدی از طریق نوبیتکس", "Cash through Nobitex"), kind: "cash", amount: mil("۵ تا ۱۰۰", "5–100"), rate: yearly23, term: l("۱، ۳، ۶ یا ۹ ماه", "1, 3, 6 or 9 months"), ltv: l("حداقل ۱.۳ برابر ارزش بدهی", "Min. 1.3x debt in collateral"), collateral: l("رمزارزهای مجاز نوبیتکس", "Eligible Nobitex crypto"), fees: reviewFees, notes: l("مطابق راهنمای نوبیتکس؛ سقف و دوره با سرویس‌دهنده تغییر می‌کند و وام به حساب بانکی واریز می‌شود.", "Nobitex help lists bank payout; cap and term vary by provider."), evidence: "provider", source: "https://exirans.com/help/discover/loan/what-is-goods-purchase-loan-vs-credit/" },
  { id: "nobitex-crypto", brand: "nobitex", categories: ["crypto"], name: l("اعتبار رمزارزی نوبیفای", "Nobify crypto credit"), kind: "crypto", amount: l("تا ۳٬۰۰۰ تتر / ۵۰۰ م تومان", "Up to 3,000 USDT / 500M toman"), term: l("منعطف؛ تسویه دلخواه", "Flexible repayment"), rate: l("کارمزد سالانه، محاسبه روزانه", "Annual fee accrued daily"), ltv: l("حداقل ۱.۳ برابر بدهی (نقد شدن ۱.۰۵)", "Min. 1.3x debt (liquidation 1.05x)"), collateral: l("رمزارزهای مجاز نوبیفای", "Eligible Nobify crypto"), fees: reviewFees, notes: l("اعتبار رمزارز به پشتوانه وثیقه؛ مبلغ، نسبت و کارمزد بسته به دارایی و شرایط جاری است.", "Crypto credit against collateral; amount, ratio and fees depend on asset and current terms."), evidence: "provider", source: "https://nobitx.com/help/discover/lending/how-to-get-lending/" },
  { id: "aban", brand: "aban", categories: ["crypto", "gold"], name: l("وام با پشتوانه دارایی", "Asset-backed cash loan"), kind: "cash", amount: l("تا ۱ میلیارد تومان", "Up to 1B toman"), term: l("۱ تا ۶ ماه", "1–6 months"), fees: reviewFees, collateral: l("رمزارز، طلای آب‌شده، فیکس‌باکس و باکس‌های مجاز", "Crypto, gold, Fixbox and eligible investment boxes"), notes: l("سقف اعلامی آبان‌تتر؛ نوع بازپرداخت و نسبت وثیقه برای هر طرح متفاوت است.", "AbanTether announced cap; repayment structure and collateral ratio vary by plan."), evidence: "provider", source: "https://t.me/s/AbanTether?before=7250" },
  { id: "bit24-cash", brand: "bit24", categories: ["crypto"], name: l("ونسی؛ وام نقدی", "Vency cash loan"), kind: "cash", amount: mil("تا ۲۰۰", "Up to 200"), rate: yearly23, term: l("۱ تا ۲۴ ماه", "1–24 months"), ltv: l("۴۰٪ تا ۷۵٪ بسته به رمزارز", "40–75% depending on token"), collateral: l("رمزارزهای مجاز بیت۲۴", "Eligible Bit24 crypto"), fees: reviewFees, notes: l("سقف جداگانه از اعتبار خرید؛ مجموع این دو سرویس تا ۴۰۰ میلیون اعلام شده.", "Separate from purchase credit; combined announced cap 400M."), evidence: "provider", source: "https://t.me/s/bit24cash?before=22329" },
];
export function collateralOffers(category: CollateralCategory) {
  return COLLATERAL_OFFERS.filter(offer => offer.categories.includes(category));
}
export function isCollateralCategory(value: string): value is CollateralCategory {
  return COLLATERAL_KEYS.includes(value as CollateralCategory);
}
