import type { Locale } from "@/model/constants";
import { MARKET_CATALOG_MAP, type MarketSeedItem } from "@/server/market-seed-catalog";
import { onlineGoldPlatform } from "@/utils/online-gold-platforms";
import { onlineSilverPlatform } from "@/utils/online-silver-platforms";
import { marketLabel } from "@/utils/market-catalog";
import type { LocalizedText } from "./market-descriptions/types";
import { cryptoDescriptions } from "./market-descriptions/crypto";
import { stocksDescriptions } from "./market-descriptions/stocks";
import { commoditiesDescriptions } from "./market-descriptions/commodities";
import { domesticDescriptions } from "./market-descriptions/domestic";
import { leveragedDescriptions } from "./market-descriptions/leveraged";
import { iranStockDescription } from "./market-descriptions/iran-stocks";

const UNIQUE_DESCRIPTIONS: Record<string, LocalizedText> = {
  ...cryptoDescriptions,
  ...stocksDescriptions,
  ...commoditiesDescriptions,
  ...domesticDescriptions,
  ...leveragedDescriptions,
};

function goldFundDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یک صندوق سرمایه‌گذاری طلا در بورس ایران است.\nدارایی اصلی آن معمولاً گواهی سپرده طلا، سکه یا اوراق مبتنی بر طلاست.\nقیمت واحدها با نرخ طلای داخلی و انتظارات تورمی تغییر می‌کند.\nخرید و فروش از طریق کارگزاری و در ساعات معاملات بورس انجام می‌شود.`;
  }
  return `${name} is a gold investment fund listed on Iran’s stock exchange.\nIts main assets are usually gold deposit certificates, coins, or gold-backed securities.\nUnit prices follow the local gold rate and inflation expectations.\nUnits are bought and sold through a broker during market hours.`;
}

function silverFundDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یک صندوق کالایی نقره قابل معامله در بورس کالاست، نه انس نقره جهانی.\nدارایی اصلی آن معمولاً گواهی سپرده شمش نقره است و قیمت واحد به تومان نمایش داده می‌شود.\nارزش واحدها با نرخ نقره داخلی، دلار و انتظارات تورمی تغییر می‌کند.\nخرید و فروش از طریق کارگزاری و در ساعات معاملات صندوق‌های کالایی انجام می‌شود.`;
  }
  return `${name} is a listed silver commodity fund on Iran’s mercantile exchange, not the global silver ounce.\nIts main asset is usually a silver bullion deposit certificate, and the unit price is shown in toman.\nUnit values follow the local silver rate, the dollar, and inflation expectations.\nUnits are bought and sold through a broker during commodity-fund hours.`;
}

function fixedIncomeFundDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یک صندوق درآمد ثابت قابل معامله در بورس ایران است.\nدارایی آن بیشتر اوراق با درآمد ثابت و سپرده بانکی است و نوسان روزانه معمولاً کم است.\nقیمت واحد به تومان و با دقت اعشار کافی نمایش داده می‌شود و بازدهی دوره‌ای در همین صفحه آمده است.\nاگر بازده یک‌ماهه موجود باشد، سود مؤثر تقریبی سالانه هم از همان بازده محاسبه می‌شود.`;
  }
  return `${name} is a listed fixed-income fund on Iran’s stock exchange.\nIts assets are mostly fixed-income securities and bank deposits, so daily moves are usually small.\nThe unit price is shown in toman with extra decimal precision, and period returns are on this page.\nWhen a one-month return is available, an approximate annualized effective yield is also shown.`;
}

function fallbackDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یکی از آیتم‌های قابل پیگیری در بخش بازار است.\nقیمت آن به‌صورت زنده به‌روزرسانی می‌شود و واحد نمایش با نوع دارایی هماهنگ است.\nبازدهی یک‌ماهه تا یک‌ساله کمک می‌کند روند اخیر را ببینید.\nاین توضیح برای آشنایی کلی است و توصیه خرید یا فروش نیست.`;
  }
  return `${name} is one of the assets you can follow in Markets.\nIts price updates live, and the display unit matches the asset type.\nReturns from one month to one year help show the recent trend.\nThis note is general background, not a buy or sell recommendation.`;
}

export function marketDescription(id: string, locale: Locale) {
  const platform = onlineGoldPlatform(id) ?? onlineSilverPlatform(id);
  if (platform) return platform[locale].join("\n");
  const unique = UNIQUE_DESCRIPTIONS[id];
  if (unique) return unique[locale];
  const item = MARKET_CATALOG_MAP[id];
  if (!item) return "";
  if (item.category === "currency") return locale === "fa"
    ? `${item.fa} از ارزهای قابل پیگیری در صرافی است.\nقیمت بازار آزاد از شبکه اطلاع رسانی طلا و ارز دریافت می‌شود.\nنرخ نمایش داده‌شده به تومان برای یک واحد ارز است.\nاین قیمت ممکن است با نرخ خرید و فروش صرافی متفاوت باشد.`
    : `${item.en} is a currency tracked in the Exchange rates section.\nThe free-market rate comes from TGJU.\nPrices are quoted in toman per currency unit.\nExchange providers may offer different actual buy and sell rates.`;
  if (item.category === "goldFunds") return goldFundDescription(item, locale);
  if (item.category === "iranSilver") return silverFundDescription(item, locale);
  if (item.category === "iranFixedIncome") return fixedIncomeFundDescription(item, locale);
  if (item.category === "iranStocks") return iranStockDescription(item, locale);
  return fallbackDescription(item, locale);
}
