import type { Locale } from "@/model/constants";
import type { MarketSeedItem } from "@/server/market-seed-catalog";

type IranIndustry = {
  keys: string[];
  fa: string;
  en: string;
  faDetail: string;
  enDetail: string;
};

const IRAN_INDUSTRIES: IranIndustry[] = [
  {
    keys: ["پتروشیمی", "پلیمر", "پلی اکریل", "شیمیایی", "شیمی"],
    fa: "پتروشیمی و شیمیایی",
    en: "petrochemicals and chemicals",
    faDetail: "سود این گروه معمولاً به نرخ خوراک، قیمت جهانی محصولات و نرخ ارز وابسته است.",
    enDetail: "Profit in this group usually depends on feedstock rates, global product prices, and the exchange rate.",
  },
  {
    keys: ["پالایش", "نفت"],
    fa: "پالایش و فرآورده نفتی",
    en: "refining and oil products",
    faDetail: "حاشیه سود پالایشگاه‌ها به فاصله قیمت نفت خام و فرآورده و سیاست نرخ‌گذاری وابسته است.",
    enDetail: "Refining margins depend on the gap between crude and product prices and on pricing policy.",
  },
  {
    keys: ["فولاد", "آهن", "ذوب", "نورد"],
    fa: "فولاد و آهن",
    en: "steel and iron",
    faDetail: "قیمت سهم معمولاً با نرخ ارز، قیمت جهانی فولاد و تقاضای ساختمان و صنعت حرکت می‌کند.",
    enDetail: "The share price usually follows the exchange rate, global steel prices, and construction and industrial demand.",
  },
  {
    keys: ["مس", "آلومین", "روی", "سرب", "معدن", "معدنی", "زغال", "ذغال"],
    fa: "معدن و فلزات اساسی",
    en: "mining and basic metals",
    faDetail: "درآمد این شرکت‌ها به قیمت جهانی فلز، حجم استخراج و نرخ ارز وابسته است.",
    enDetail: "Revenue depends on global metal prices, extraction volume, and the exchange rate.",
  },
  {
    keys: ["بانک"],
    fa: "بانکی",
    en: "banking",
    faDetail: "سود بانک به نرخ سود، کیفیت تسهیلات و درآمد کارمزدی وابسته است.",
    enDetail: "Bank profit depends on interest rates, loan quality, and fee income.",
  },
  {
    keys: ["بیمه"],
    fa: "بیمه",
    en: "insurance",
    faDetail: "عملکرد بیمه‌ها به حق بیمه صادره، ضریب خسارت و بازده سرمایه‌گذاری وابسته است.",
    enDetail: "Insurer results depend on written premiums, loss ratios, and investment returns.",
  },
  {
    keys: ["لیزینگ", "واسپاری"],
    fa: "لیزینگ",
    en: "leasing",
    faDetail: "درآمد لیزینگ از تأمین مالی اقساطی می‌آید و به نرخ سود و کیفیت مطالبات وابسته است.",
    enDetail: "Leasing income comes from installment finance and depends on rates and receivable quality.",
  },
  {
    keys: ["تامین سرمایه", "تأمین سرمایه"],
    fa: "تأمین سرمایه",
    en: "investment banking",
    faDetail: "این شرکت‌ها خدمات مالی بازار سرمایه مثل تعهد پذیره‌نویسی و مشاوره ارائه می‌دهند.",
    enDetail: "These firms provide capital-market services such as underwriting and advisory.",
  },
  {
    keys: ["سیمان"],
    fa: "سیمان",
    en: "cement",
    faDetail: "فروش سیمان به ساخت‌وساز داخلی، نرخ انرژی و امکان صادرات وابسته است.",
    enDetail: "Cement sales depend on domestic construction, energy costs, and export access.",
  },
  {
    keys: ["دارو", "دارویی", "داروسازی"],
    fa: "دارویی",
    en: "pharmaceuticals",
    faDetail: "سود دارویی به نرخ‌گذاری دارو، تأمین مواد اولیه و پوشش بیمه‌ای وابسته است.",
    enDetail: "Pharma profit depends on drug pricing, raw-material supply, and insurance coverage.",
  },
  {
    keys: ["خودرو", "سایپا", "زامیاد", "بهمن"],
    fa: "خودرو و قطعات",
    en: "autos and parts",
    faDetail: "وضعیت این گروه به تیراژ تولید، قیمت‌گذاری خودرو و هزینه قطعات وابسته است.",
    enDetail: "This group depends on production volume, vehicle pricing, and parts costs.",
  },
  {
    keys: ["لاستیک", "تایر"],
    fa: "لاستیک",
    en: "tires",
    faDetail: "فروش تایر به تولید خودرو، بازار جایگزینی و قیمت مواد اولیه وابسته است.",
    enDetail: "Tire sales depend on vehicle production, the replacement market, and raw-material prices.",
  },
  {
    keys: ["قند", "شکر"],
    fa: "قند و شکر",
    en: "sugar",
    faDetail: "سود این شرکت‌ها به قیمت چغندر یا شکر خام، نرخ فروش و فصل برداشت وابسته است.",
    enDetail: "Profit depends on beet or raw-sugar prices, selling rates, and the harvest season.",
  },
  {
    keys: ["شیر", "لبنی", "لبنیات", "پگاه"],
    fa: "لبنیات",
    en: "dairy",
    faDetail: "حاشیه سود لبنی به قیمت شیر خام، خوراک دام و نرخ فروش محصول وابسته است.",
    enDetail: "Dairy margins depend on raw-milk prices, feed costs, and product selling rates.",
  },
  {
    keys: ["غذایی", "کشاورزی", "کشت", "دام", "زراعت"],
    fa: "غذایی و کشاورزی",
    en: "food and agriculture",
    faDetail: "عملکرد این گروه به قیمت مواد اولیه، مصرف خانوار و شرایط تولید وابسته است.",
    enDetail: "Results depend on input prices, household consumption, and production conditions.",
  },
  {
    keys: ["کاشی", "سرامیک"],
    fa: "کاشی و سرامیک",
    en: "tiles and ceramics",
    faDetail: "فروش این صنعت به ساخت‌وساز، صادرات و هزینه انرژی وابسته است.",
    enDetail: "Sales depend on construction, exports, and energy costs.",
  },
  {
    keys: ["ساختمان", "مسکن", "عمران", "خانه سازی"],
    fa: "ساختمان و مسکن",
    en: "construction and housing",
    faDetail: "ارزش این شرکت‌ها به پروژه‌های عمرانی، بازار مسکن و هزینه ساخت وابسته است.",
    enDetail: "Company value depends on construction projects, the housing market, and building costs.",
  },
  {
    keys: ["بورس"],
    fa: "نهاد بازار سرمایه",
    en: "capital-market infrastructure",
    faDetail: "درآمد این شرکت‌ها به ارزش و تعداد معاملات بازار وابسته است.",
    enDetail: "Revenue depends on market trading value and volume.",
  },
  {
    keys: ["نیروگاه", "نیروگاهی", "تولید نیروی برق", "تولید برق", "برق"],
    fa: "نیروگاهی و انرژی",
    en: "power and energy",
    faDetail: "درآمد نیروگاه به نرخ خرید برق، آمادگی تولید و هزینه سوخت وابسته است.",
    enDetail: "Plant revenue depends on power purchase rates, availability, and fuel costs.",
  },
  {
    keys: ["مخابرات", "ارتباطات", "داده", "اینترنت"],
    fa: "ارتباطات و فناوری",
    en: "telecom and technology",
    faDetail: "درآمد این گروه به تعداد مشترک، تعرفه خدمات و سرمایه‌گذاری شبکه وابسته است.",
    enDetail: "Revenue depends on subscriber numbers, service tariffs, and network investment.",
  },
  {
    keys: ["پرداخت", "الکترونیک"],
    fa: "پرداخت و فناوری مالی",
    en: "payments and fintech",
    faDetail: "درآمد پرداخت‌یارها به تعداد تراکنش، کارمزد شاپرکی و رقابت خدمات وابسته است.",
    enDetail: "Payment-company revenue depends on transaction counts, fees, and service competition.",
  },
  {
    keys: ["حمل", "کشتیرانی", "ریلی", "ریل"],
    fa: "حمل‌ونقل",
    en: "transportation",
    faDetail: "عملکرد حمل‌ونقل به حجم بار، نرخ کرایه و هزینه سوخت وابسته است.",
    enDetail: "Transport results depend on cargo volume, freight rates, and fuel costs.",
  },
  {
    keys: ["سرمایه گذاری", "سرمایه‌گذاری", "هلدینگ", "گروه مالی", "گروه صنعتی"],
    fa: "سرمایه‌گذاری و هلدینگ",
    en: "investment holding",
    faDetail: "ارزش هلدینگ بیشتر از پرتفوی شرکت‌های زیرمجموعه و سود تقسیمی آن‌ها می‌آید.",
    enDetail: "Holding-company value comes mainly from subsidiaries and their dividends.",
  },
];

function cleanCompanyName(value: string) {
  return value.replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeIndustryText(value: string) {
  return value.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ").replace(/\s+/g, " ").trim();
}

function includesIndustryKey(haystack: string, key: string) {
  const needle = normalizeIndustryText(key);
  if (needle.length <= 2) {
    return haystack.split(" ").includes(needle);
  }
  return haystack.includes(needle);
}

function iranIndustry(item: MarketSeedItem) {
  const haystack = normalizeIndustryText(
    `${item.keywords ?? ""} ${item.fa} ${item.en}`,
  );
  return IRAN_INDUSTRIES.find((industry) =>
    industry.keys.some((key) => includesIndustryKey(haystack, key)),
  );
}

export function iranStockDescription(item: MarketSeedItem, locale: Locale) {
  const ticker = locale === "fa" ? item.fa : item.en;
  const company = cleanCompanyName(item.keywords || item.fa);
  const industry = iranIndustry(item);
  if (locale === "fa") {
    const industryLine = industry
      ? `این نماد در گروه ${industry.fa} قرار می‌گیرد.`
      : "این نماد در بورس اوراق بهادار تهران یا فرابورس معامله می‌شود.";
    const detail = industry
      ? industry.faDetail
      : "قیمت سهم به عملکرد شرکت، صنعت مربوط و وضعیت کلی بازار سرمایه وابسته است.";
    return `${ticker} نماد معاملاتی شرکت ${company} در بازار سرمایه ایران است.\n${industryLine}\n${detail}\nقیمت این سهم به تومان نمایش داده می‌شود و بازدهی دوره‌ای آن در همین صفحه آمده است.`;
  }
  const industryLine = industry
    ? `This ticker belongs to the ${industry.en} group.`
    : "This ticker trades on the Tehran Stock Exchange or Iran Fara Bourse.";
  const detail = industry
    ? industry.enDetail
    : "The share price depends on company results, its industry, and the broader capital market.";
  return `${ticker} is the trading symbol of ${company} on Iran’s capital market.\n${industryLine}\n${detail}\nThe share price is shown in toman, and period returns are on this page.`;
}
