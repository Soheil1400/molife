import { normalizeMarketSearch } from "@/utils/market-catalog";

// The board reports ISIC subgroups. Group related subgroups into exchange industries,
// using the names on the Shakhesban market index board as the industry labels.
const industries = [
  ["banks", "بانک‌ها و مؤسسات اعتباری", "Banks and credit institutions",
    /واسطه های پولی|واسطه گریهای پولی/],
  ["cement", "سیمان، آهک و گچ", "Cement, lime and plaster",
    /سیمان.*گچ/],
  ["metals", "فلزات اساسی", "Basic metals",
    /آهن و فولاد پایه|فلزات گرانبهای غیرآهن/],
  ["chemical", "محصولات شیمیایی", "Chemicals",
    /مواد شیمیایی|محصولات شیمیایی|الیاف مصنوعی|کود و ترکیبات|شوینده|رنگ بتونه|پلاستیک اولیه/],
  ["refining", "فرآورده‌های نفتی", "Refined petroleum",
    /محصولات پالایش شده|فرآورده های نفتی/],
  ["metal-ores", "استخراج کانه‌های فلزی", "Metal ore mining",
    /استخراج آهن|استخراج.*کانه های فلزی/],
  ["coal", "زغال‌سنگ", "Coal mining", /زغال سنگ/],
  ["mining", "سایر معادن", "Other mining", /استخراج سنگ و ماسه/],
  ["holding", "چندرشته‌ای صنعتی", "Industrial conglomerates", /چندرشته ای صنعتی/],
  ["vehicles", "خودرو و ساخت قطعات", "Automobiles and parts",
    /وسایل نقلیه موتوری|فروش وسائط نقلیه/],
  ["insurance", "بیمه و بازنشستگی", "Insurance and pensions",
    /بیمه زندگی|بیمه غیر زندگی|فعالیتهای مالی و اجرایی/],
  ["investing", "سرمایه‌گذاری‌ها", "Investment companies", /زیرگروه سایر واسطه های مالی/],
  ["finance", "سایر فعالیت‌های مالی", "Other financial services",
    /سایر واسطه ها|لیزینگ مالی|تامین وجوه بیمه|اوراق بهادار|اداره بازارهای مالی/],
  ["sugar", "قند و شکر", "Sugar", /قند و شکر/],
  ["agriculture", "زراعت و دامپروری", "Agriculture and livestock",
    /دامپروری|پرورش طیور|پرورش حیوانات|پرورش محصولات|پرورش و نگهداری/,
  ],
  ["food", "محصولات غذایی و آشامیدنی", "Food and beverages",
    /لبنیات|نان و محصولات|نشاسته|کاکائو|روغن های حیوانی|محصولات غذایی|جو و مااشعیر|نوشابه|خوراک آماده دام/],
  ["medicine", "مواد و محصولات دارویی", "Pharmaceuticals",
    /داروهای شیمیایی|محصولات دارویی/],
  ["transport", "حمل‌ونقل و انبارداری", "Transport and storage", /حمل و نقل/],
  ["real-estate", "انبوه‌سازی و املاک", "Real estate", /املاک و مستغلات/],
  ["utilities", "آب، برق و گاز", "Utilities", /توزیع آب|نیروی برق|برق،گاز،بخار/],
  ["engineering", "خدمات فنی و مهندسی", "Engineering services",
    /مشاوره فنی|آزمایش فنی|تحلیل فنی|فعالیتهای حرفه ای علمی و فنی/],
  ["construction", "ساختمان و پیمانکاری", "Construction", /ساختمان و مهندسی عمران/],
  ["ceramics", "کاشی و سرامیک", "Tiles and ceramics", /سرامیک/],
  ["non-metal", "سایر محصولات کانی غیرفلزی", "Other non-metallic mineral products",
    /تولید شیشه|فرآورده های نسوز|محصولات معدنی غیرفلزی/],
  ["it", "رایانه و نرم‌افزار", "IT and software",
    /رایانه ای|نرم افزار|رایانه و تجهیزات جانبی/],
  ["telecom", "مخابرات و ارتباطات", "Telecommunications", /مخابرات|خدمات ارزش افزوده/],
  ["communications-equipment", "وسایل ارتباطی و الکترونیکی", "Communications equipment",
    /فرستنده رادیو|گیرنده رادیو|تجهیزات الکترونیکی/],
  ["electrical", "دستگاه‌های برقی", "Electrical equipment",
    /لامپ برقی|کنترل برق|مبدلهای الکتریکی|سیم و کابل|پیل و باتری/],
  ["fabricated", "محصولات فلزی", "Fabricated metal products",
    /محصولات فلزی|مواد بخار|کارد و چنگال/],
  ["machinery", "ماشین‌آلات و تجهیزات", "Machinery and equipment",
    /ماشین آلات|ماشین‌آلات|تجهیزات بالابر|اجاق|وسایل خانگی|پمپ،کمپرسور/],
  ["rubber", "لاستیک و پلاستیک", "Rubber and plastics", /تایر|محصولات لاستیکی|محصولات پلاستیکی/],
  ["textiles", "منسوجات", "Textiles", /ریسندگی|فرش و قالی/],
  ["leather", "محصولات چرمی", "Leather and footwear", /تولید کفش/],
  ["wood", "محصولات چوبی", "Wood products", /تولید تخته/],
  ["paper", "محصولات کاغذی", "Paper products", /کاغذ/],
  ["printing", "انتشار و چاپ", "Publishing and printing", /^چاپ$/],
  ["retail", "عمده‌فروشی و خرده‌فروشی", "Wholesale and retail", /خرده فروشی|عمده فروشی/],
  ["hospitality", "هتل و رستوران", "Hospitality", /هتلها|خدماتی مربوط به غذا/],
  ["oil-services", "استخراج نفت و گاز", "Oil and gas services", /استخراج نفت و گاز/],
  ["healthcare", "سلامت و خدمات بیمارستانی", "Healthcare", /بیمارستانی/],
  ["arts", "فعالیت‌های هنری و ورزشی", "Arts and sports", /فعالیت.{0,3}های ورزشی|هنری/],
] as const;

export function iranIndustry(subgroup: string) {
  const name = normalizeMarketSearch(subgroup);
  const industry = industries.find(([, , , match]) => match.test(name));
  if (industry) {
    const [id, fa, en] = industry;
    return { id, fa, en };
  }
  return { id: "other", fa: "سایر گروه‌ها", en: "Other industries" };
}

// TSETMC market-watch csv/cSecVal industry codes. Unrecognized codes stay in Other.
// https://github.com/semnan-university-ai/tsetmc-dataset/blob/master/tsetmc.xml
const sectorCodes: Record<string, string> = {
  "01": "agriculture", "10": "coal", "11": "oil-services", "13": "metal-ores", "14": "mining",
  "17": "textiles", "19": "leather", "20": "wood", "21": "paper", "22": "printing",
  "23": "refining", "25": "rubber", "27": "metals", "28": "fabricated", "29": "machinery",
  "31": "electrical", "32": "communications-equipment", "33": "healthcare", "34": "vehicles",
  "38": "sugar", "39": "holding", "40": "utilities", "42": "food", "43": "medicine", "44": "chemical",
  "45": "construction", "47": "retail", "49": "ceramics", "53": "cement", "54": "non-metal",
  "55": "hospitality", "56": "investing", "57": "banks", "58": "finance", "60": "transport",
  "64": "telecom", "65": "finance", "66": "insurance", "67": "finance", "70": "real-estate",
  "72": "it", "73": "telecom", "74": "engineering",
};

export function iranIndustryFromCode(code: unknown) {
  const key = String(code ?? "").trim().padStart(2, "0");
  const match = industries.find(([id]) => id === sectorCodes[key]);
  if (!match) return iranIndustry("");
  const [id, fa, en] = match;
  return { id, fa, en };
}
