import type { MarketCatalogSeedItem } from "@/model/market";
import { platformFields, type OnlineGoldPlatform, type PlatformFact, type PlatformField, type PlatformSource } from "@/utils/online-gold-platforms";

// Distinct IDs keep gold and silver holdings, alerts and watchlists independent.
const platforms = [
  ["wallgold", "wallgold", "وال‌گلد", "WallGold", "wallgold.svg"],
  ["daric", "daric", "داریک", "Daric", "daric.svg"],
  ["melligold", "melli-gold", "ملی‌گلد", "MelliGold", "melligold.png"],
  ["gerami", "gerami", "گرمی", "Gerami", "silver.svg"],
  ["zarpay", "zarpay", "زرپی", "Zarpay", "silver.svg"],
  ["invi", "invi", "اینوی", "Invi", "silver.svg"],
  ["ecogold", "ecogold", "اکوگلد", "EcoGold", "silver.svg"],
  ["digigold", "digigold", "دیجی‌گلد", "DigiGold", "silver.svg"],
  ["snappsarmayeh", "snappsarmayeh", "اسنپ سرمایه", "Snapp Sarmayeh", "silver.svg"],
  ["zarpin", "zarpin", "زرپین", "Zarpin", "zarpin.svg"],
  ["noghresea", "talasea", "نقره‌سی", "Noghresea", "silver.svg"],
] as const;

export const ONLINE_SILVER_CATALOG: MarketCatalogSeedItem[] = platforms.map(([id, , fa, en, logo]) => ({
  id: `os_${id}`, category: "onlineSilver", fa: `نقره ${fa}`, en: `${en} silver`,
  unit: "toman", logo: `/brands/${logo}`, keywords: `${fa} ${en} نقره آنلاین silver`,
}));
export const SILVER_ID_BY_SLUG = new Map<string, string>(platforms.map(([id, slug]) => [slug, `os_${id}`]));
const silverIds = new Set(ONLINE_SILVER_CATALOG.map(item => item.id));
export const isOnlineSilver = (id: string) => silverIds.has(id);

export const silverPlatformFields = {
  ...platformFields,
  loan: { fa: "وام نقدی با وثیقه نقره", en: "Silver-backed cash loan" },
  installments: { fa: "خرید قسطی نقره", en: "Silver installments" },
};
const comparison: PlatformSource = { href: "https://api.zarscope.com/api/platforms/price-compare/?metal=silver", fa: "مقایسه نقره زر اسکوپ", en: "Zarscope silver comparison" };
const fact = (fa: string, en: string, availability?: PlatformFact["availability"], source = comparison): PlatformFact => ({
  value: { fa, en }, evidence: "reported", source, availability,
});
const unknown: PlatformFact = { value: { fa: "تأیید نشده", en: "Not verified" }, evidence: "unknown" };
const no = (fa: string, en: string) => fact(fa, en, "unavailable");
const yes = (fa: string, en: string) => fact(fa, en, "available");
const fee = (value: string, en = value) => fact(value, en);
const melliInstall: PlatformSource = { href: "https://telegram.me/s/melligold_com?before=1145", fa: "اطلاعیه ملی‌گلد", en: "MelliGold announcement" };
const noghreInstall: PlatformSource = { href: "https://vista.ir/n/eghtesadonline/kz6lf", fa: "اطلاعیه همکاری دیجی‌پی", en: "DigiPay partnership announcement" };

// Only silver-specific terms are used. Gold-backed loans and gold cards are not inherited.
const details: Record<string, Partial<Record<PlatformField, PlatformFact>>> = {
  wallgold: {
    physical: no("تحویل و انتقال نقره در حال حاضر فعال نیست", "Silver delivery and transfer not active"),
    buyFee: fee("۱٪؛ نرخ اعلامی مقایسه، سفارش را بررسی کنید", "1%; comparison rate, check checkout"),
    sellFee: fee("۱٪؛ نرخ اعلامی مقایسه", "1%; comparison rate"),
  },
  daric: {
    physical: yes("شمش ۵۰۰ گرمی و یک کیلوگرمی؛ تحویل حضوری، هزینه تأیید نشده", "500 g and 1 kg bars; pickup, fee unverified"),
    buyFee: fee("۰٫۵٪", "0.5%"), sellFee: fee("۰٫۵٪", "0.5%"),
  },
  melligold: {
    installments: { ...fact("تا ۴۰۰ میلیون تومان؛ ۱۲ ماهه با هزینه خدمات ۹٪؛ کف تأیید نشده", "Up to 400M toman; 12 months, 9% service fee; minimum unverified", "available", melliInstall), evidence: "official" },
    physical: yes("بخش تحویل فیزیکی دارد؛ حداقل وزن و هزینه تأیید نشده", "Physical delivery section; minimum and fee unverified"),
    buyFee: fee("۰٫۹۹٪", "0.99%"), sellFee: fee("۰٫۹۹٪", "0.99%"),
    settlement: fact("پایا؛ تا ۲۴ ساعت کاری", "Paya; up to 24 working hours"),
  },
  gerami: {
    physical: { ...fact("تحویل عمومی در تهران؛ شرایط اختصاصی نقره تأیید نشده", "General delivery in Tehran; silver-specific terms unverified"), availability: "unknown" },
    buyFee: fee("۱٪", "1%"), sellFee: fee("۱٪", "1%"),
    settlement: fact("پایا؛ حداقل برداشت ۱۵۰ هزار تومان", "Paya; minimum withdrawal 150,000 toman"),
  },
  zarpay: {
    physical: yes("ساچمه ۵ تا ۱۰۰ گرم: ۱٫۵٪؛ شمش یک کیلو: ۱٫۵ تا ۳٫۵٪؛ شمش کوچک تا ۳۰٫۵٪؛ تا ۳ روز کاری", "5–100 g granules: 1.5%; 1 kg bars: 1.5–3.5%; small bars up to 30.5%; up to 3 business days"),
    buyFee: fee("۱٪", "1%"), sellFee: fee("۱٪", "1%"),
    settlement: fact("آنی برای بانک‌های منتخب؛ سایرین پایا. کارمزد بانکی ۰٫۰۴٪ تا ۱۰ هزار تومان", "Instant for selected banks; otherwise Paya. Bank fee 0.04%, capped at 10,000 toman"),
  },
  invi: {
    physical: no("اعلام شده به‌زودی؛ فعلاً فعال نیست", "Announced as coming soon; not active"),
    buyFee: fee("۱٪", "1%"), sellFee: fee("۱٪", "1%"),
  },
  ecogold: {
    physical: no("به‌زودی؛ فعلاً فعال نیست", "Coming soon; not active"),
    buyFee: fee("۰٫۵٪ از وزن", "0.5% of weight"), sellFee: fee("۱٪ از مبلغ", "1% of amount"),
  },
  digigold: {
    physical: yes("فروش شمش فیزیکی ۵۰ و ۱۰۰ گرمی؛ قیمت تابلوی نقره معادل نرخ قطعی محصول نیست", "Physical 50 g and 100 g bars; board price is not the final product price"),
  },
  snappsarmayeh: {
    physical: yes("شمش؛ درخواست پس از ۷۲ ساعت از آخرین خرید، هزینه تأیید نشده", "Bars; request 72 hours after last purchase, fee unverified"),
    buyFee: fee("۲٪", "2%"), sellFee: fee("۲٪", "2%"),
  },
  zarpin: {
    physical: no("تحویل نقره هنوز فعال نیست", "Silver delivery not active"),
    buyFee: fee("۱٪؛ تعرفه اعلامی، معامله فعلاً غیرفعال", "1%; published rate, trading currently inactive"),
    sellFee: fee("۱٪؛ تعرفه اعلامی", "1%; published rate"),
  },
  noghresea: {
    installments: fact("با دیجی‌پی تا ۱۰۰ میلیون تومان؛ کف تأیید نشده", "Via DigiPay up to 100M toman; minimum unverified", "available", noghreInstall),
    physical: yes("تحویل فیزیکی؛ وزن و هزینه طبق سفارش", "Physical delivery; weight and fee at checkout"),
    buyFee: fee("۱٪", "1%"), sellFee: fee("۱٪", "1%"),
    settlement: fact("چرخه پایا در روز کاری؛ حداقل ۵۰ هزار تومان", "Paya on business days; minimum 50,000 toman"),
    withdrawal: fact("۲۰۰ میلیون تومان در روز", "200M toman per day"),
  },
};

export function onlineSilverPlatform(id: string): OnlineGoldPlatform | undefined {
  if (!isOnlineSilver(id)) return undefined;
  const overrides = details[id.slice(3)] ?? {};
  const facts = Object.fromEntries((Object.keys(platformFields) as PlatformField[]).map(key => [key, overrides[key] ?? unknown])) as OnlineGoldPlatform["facts"];
  const groups: PlatformField[][] = [["loan", "credit", "installments"], ["physical", "gift"], ["buyFee", "sellFee"], ["settlement", "withdrawal", "deposit"]];
  const summary = (locale: "fa" | "en") => groups.map(group => group.map(key => `${silverPlatformFields[key][locale]}: ${facts[key].value[locale]}`).join(" · "));
  return {
    metal: "silver", facts, fa: summary("fa"), en: summary("en"),
    sources: [...new Map(Object.values(facts).flatMap(f => f.source ? [[f.source.href, f.source] as const] : [])).values()],
  };
}
