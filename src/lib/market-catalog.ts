export type MarketUnit = "toman" | "usd" | "percent" | "point";

export type MarketCategoryId =
  | "crypto"
  | "stocks"
  | "commodities"
  | "goldFunds"
  | "onlineGold"
  | "domestic";

export type MarketCatalogItem = {
  id: string;
  category: MarketCategoryId;
  fa: string;
  en: string;
  unit: MarketUnit;
  logo: string;
};

export const DEFAULT_MARKET_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "sp500",
  "nvda",
  "ant",
  "googl",
  "btc",
  "eth",
] as const;

export const LEGACY_DEFAULT_MARKET_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "bond30",
  "bond10",
  "bond2",
  "sp500",
  "nvda",
  "ant",
  "googl",
  "btc",
  "eth",
] as const;

export const DEFAULT_BOND_IDS = ["bond30", "bond10", "bond2"] as const;

export const ASSET_QUOTE_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "btc",
  "eth",
  "nvda",
  "ant",
  "googl",
] as const;

export const MARKET_CATEGORIES: Array<{
  id: MarketCategoryId;
  fa: string;
  en: string;
}> = [
  { id: "crypto", fa: "کریپتو", en: "Crypto" },
  { id: "stocks", fa: "سهام آمریکا", en: "US stocks" },
  { id: "commodities", fa: "کالا", en: "Commodities" },
  { id: "goldFunds", fa: "صندوق طلا", en: "Gold funds" },
  { id: "onlineGold", fa: "طلای آنلاین", en: "Online gold" },
  { id: "domestic", fa: "داخلی", en: "Domestic" },
];

export const MARKET_CATALOG: MarketCatalogItem[] = [
  { id: "btc", category: "crypto", fa: "بیت‌کوین", en: "Bitcoin", unit: "usd", logo: "/brands/bitcoin.svg" },
  { id: "eth", category: "crypto", fa: "اتریوم", en: "Ethereum", unit: "usd", logo: "/brands/ethereum.svg" },
  { id: "crypto_usdt", category: "crypto", fa: "تتر", en: "Tether", unit: "usd", logo: "/brands/tether.svg" },
  { id: "usdc", category: "crypto", fa: "یو‌اس‌دی کوین", en: "USD Coin", unit: "usd", logo: "/brands/usdc.svg" },
  { id: "bnb", category: "crypto", fa: "بایننس کوین", en: "BNB", unit: "usd", logo: "/brands/bnb.svg" },
  { id: "xrp", category: "crypto", fa: "ریپل", en: "XRP", unit: "usd", logo: "/brands/xrp.svg" },
  { id: "sol", category: "crypto", fa: "سولانا", en: "Solana", unit: "usd", logo: "/brands/sol.svg" },
  { id: "trx", category: "crypto", fa: "ترون", en: "TRON", unit: "usd", logo: "/brands/trx.svg" },
  { id: "hype", category: "crypto", fa: "هایپرلیکوئید", en: "Hyperliquid", unit: "usd", logo: "/brands/hype.svg" },
  { id: "zec", category: "crypto", fa: "زی‌کش", en: "Zcash", unit: "usd", logo: "/brands/zec.svg" },
  { id: "leo", category: "crypto", fa: "لئو", en: "UNUS SED LEO", unit: "usd", logo: "/brands/leo.svg" },
  { id: "doge", category: "crypto", fa: "دوج‌کوین", en: "Dogecoin", unit: "usd", logo: "/brands/doge.svg" },
  { id: "usds", category: "crypto", fa: "یو‌اس‌دی‌اس", en: "USDS", unit: "usd", logo: "/brands/usds.svg" },
  { id: "xmr", category: "crypto", fa: "مونرو", en: "Monero", unit: "usd", logo: "/brands/xmr.svg" },
  { id: "link", category: "crypto", fa: "چین‌لینک", en: "Chainlink", unit: "usd", logo: "/brands/link.svg" },
  { id: "ada", category: "crypto", fa: "کاردانو", en: "Cardano", unit: "usd", logo: "/brands/ada.svg" },
  { id: "usde", category: "crypto", fa: "اتنا یو‌اس‌دی", en: "Ethena USDe", unit: "usd", logo: "/brands/usde.svg" },
  { id: "dai", category: "crypto", fa: "دای", en: "Dai", unit: "usd", logo: "/brands/dai.svg" },
  { id: "xlm", category: "crypto", fa: "استلار", en: "Stellar", unit: "usd", logo: "/brands/xlm.svg" },
  { id: "bch", category: "crypto", fa: "بیت‌کوین کش", en: "Bitcoin Cash", unit: "usd", logo: "/brands/bch.svg" },

  { id: "sp500", category: "stocks", fa: "S&P 500", en: "S&P 500", unit: "point", logo: "/brands/sp500.svg" },
  { id: "aapl", category: "stocks", fa: "اپل", en: "Apple", unit: "usd", logo: "/brands/aapl.svg" },
  { id: "googl", category: "stocks", fa: "سهام گوگل", en: "Google stock", unit: "usd", logo: "/brands/google.svg" },
  { id: "nvda", category: "stocks", fa: "سهام انویدیا", en: "NVIDIA stock", unit: "usd", logo: "/brands/nvidia.svg" },
  { id: "msft", category: "stocks", fa: "مایکروسافت", en: "Microsoft", unit: "usd", logo: "/brands/msft.svg" },
  { id: "amzn", category: "stocks", fa: "آمازون", en: "Amazon", unit: "usd", logo: "/brands/amzn.svg" },
  { id: "ant", category: "stocks", fa: "سهام انتروپیک", en: "Anthropic stock", unit: "usd", logo: "/brands/anthropic.svg" },
  { id: "spcx", category: "stocks", fa: "اسپیس‌ایکس", en: "SpaceX", unit: "usd", logo: "/brands/spcx.svg" },
  { id: "avgo", category: "stocks", fa: "برادکام", en: "Broadcom", unit: "usd", logo: "/brands/avgo.svg" },
  { id: "meta", category: "stocks", fa: "متا", en: "Meta", unit: "usd", logo: "/brands/meta.svg" },
  { id: "tsla", category: "stocks", fa: "تسلا", en: "Tesla", unit: "usd", logo: "/brands/tsla.svg" },
  { id: "brkb", category: "stocks", fa: "برکشایر هاتاوی", en: "Berkshire Hathaway", unit: "usd", logo: "/brands/brkb.svg" },
  { id: "lly", category: "stocks", fa: "الی لیلی", en: "Eli Lilly", unit: "usd", logo: "/brands/lly.svg" },
  { id: "wmt", category: "stocks", fa: "وال‌مارت", en: "Walmart", unit: "usd", logo: "/brands/wmt.svg" },
  { id: "mu", category: "stocks", fa: "میکرون", en: "Micron", unit: "usd", logo: "/brands/mu.svg" },
  { id: "amd", category: "stocks", fa: "ای‌ام‌دی", en: "AMD", unit: "usd", logo: "/brands/amd.svg" },
  { id: "jpm", category: "stocks", fa: "جی‌پی مورگان", en: "JPMorgan", unit: "usd", logo: "/brands/jpm.svg" },
  { id: "v", category: "stocks", fa: "ویزا", en: "Visa", unit: "usd", logo: "/brands/v.svg" },
  { id: "xom", category: "stocks", fa: "اکسون موبیل", en: "ExxonMobil", unit: "usd", logo: "/brands/xom.svg" },
  { id: "jnj", category: "stocks", fa: "جانسون اند جانسون", en: "Johnson & Johnson", unit: "usd", logo: "/brands/jnj.svg" },
  { id: "ma", category: "stocks", fa: "مسترکارت", en: "Mastercard", unit: "usd", logo: "/brands/ma.svg" },

  { id: "gold", category: "commodities", fa: "طلای جهانی", en: "Global gold", unit: "usd", logo: "/brands/gold.svg" },
  { id: "silver", category: "commodities", fa: "نقره جهانی", en: "Global silver", unit: "usd", logo: "/brands/silver.svg" },
  { id: "copper", category: "commodities", fa: "مس جهانی", en: "Global copper", unit: "usd", logo: "/brands/copper.svg" },
  { id: "brent", category: "commodities", fa: "نفت برنت", en: "Brent oil", unit: "usd", logo: "/brands/brent.svg" },
  { id: "wti", category: "commodities", fa: "نفت WTI", en: "WTI oil", unit: "usd", logo: "/brands/wti.svg" },
  { id: "bond30", category: "commodities", fa: "اوراق ۳۰ ساله", en: "30Y Treasury", unit: "percent", logo: "/brands/treasury.svg" },
  { id: "bond10", category: "commodities", fa: "اوراق ۱۰ ساله", en: "10Y Treasury", unit: "percent", logo: "/brands/treasury.svg" },
  { id: "bond2", category: "commodities", fa: "اوراق ۲ ساله", en: "2Y Treasury", unit: "percent", logo: "/brands/treasury.svg" },

  { id: "gf_ayar", category: "goldFunds", fa: "عیار", en: "Ayar", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_tala", category: "goldFunds", fa: "طلا", en: "Tala", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_kahroba", category: "goldFunds", fa: "کهربا", en: "Kahroba", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_mesghal", category: "goldFunds", fa: "مثقال", en: "Mesghal fund", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_ganj", category: "goldFunds", fa: "گنج", en: "Ganj", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_gohar", category: "goldFunds", fa: "گوهر", en: "Gohar", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zarvan", category: "goldFunds", fa: "زروان", en: "Zarvan", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_javaher", category: "goldFunds", fa: "جواهر", en: "Javaher", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_tabesh", category: "goldFunds", fa: "تابش", en: "Tabesh", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_raztoranj", category: "goldFunds", fa: "رز ترنج", en: "Raz Toranj", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zar", category: "goldFunds", fa: "زر", en: "Zar", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_atash", category: "goldFunds", fa: "آتش", en: "Atash", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_derakhshan", category: "goldFunds", fa: "درخشان", en: "Derakhshan", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_riton", category: "goldFunds", fa: "ریتون", en: "Riton", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_altun", category: "goldFunds", fa: "آلتون", en: "Altun", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_nab", category: "goldFunds", fa: "ناب", en: "Nab", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zarfam", category: "goldFunds", fa: "زرفام", en: "Zarfam", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_jamtala", category: "goldFunds", fa: "جام طلا", en: "Jam Tala", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zomorod", category: "goldFunds", fa: "زمرد", en: "Zomorod", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_emerald", category: "goldFunds", fa: "امرالد", en: "Emerald", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_nafis", category: "goldFunds", fa: "نفیس", en: "Nafis", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_golda", category: "goldFunds", fa: "گلدا", en: "Golda", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_lian", category: "goldFunds", fa: "لیان", en: "Lian", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zargar", category: "goldFunds", fa: "زرگر", en: "Zargar", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_ghirat", category: "goldFunds", fa: "قیراط", en: "Ghirat", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_goldis", category: "goldFunds", fa: "گلدیس", en: "Goldis", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_miras", category: "goldFunds", fa: "میراث", en: "Miras", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_rozgold", category: "goldFunds", fa: "رزگلد", en: "Rozgold", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_neginfars", category: "goldFunds", fa: "نگین فارس", en: "Negin Fars", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_hira", category: "goldFunds", fa: "هیرا", en: "Hira", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_dorna", category: "goldFunds", fa: "درنا", en: "Dorna", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_hamyan", category: "goldFunds", fa: "همیان", en: "Hamyan", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_mehrgold", category: "goldFunds", fa: "مهرگلد", en: "Mehrgold", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_dafineh", category: "goldFunds", fa: "دفینه", en: "Dafineh", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_gholakgold", category: "goldFunds", fa: "قلک گلد", en: "Gholak Gold", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_taj", category: "goldFunds", fa: "تاج", en: "Taj", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_zariran", category: "goldFunds", fa: "زریران", en: "Zariran", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gf_medal", category: "goldFunds", fa: "مدال", en: "Medal", unit: "toman", logo: "/brands/gold.svg" },

  { id: "wallgold", category: "onlineGold", fa: "وال‌گلد", en: "WallGold", unit: "toman", logo: "/brands/wallgold.svg" },
  { id: "daric", category: "onlineGold", fa: "داریک", en: "Daric", unit: "toman", logo: "/brands/daric.svg" },
  { id: "melligold", category: "onlineGold", fa: "ملی‌گلد", en: "MelliGold", unit: "toman", logo: "/brands/melligold.png" },
  { id: "milli", category: "onlineGold", fa: "میلی", en: "Milli", unit: "toman", logo: "/brands/milli.svg" },
  { id: "digikala", category: "onlineGold", fa: "دیجی‌کالا", en: "Digikala", unit: "toman", logo: "/brands/digikala.png" },
  { id: "zarpin", category: "onlineGold", fa: "زرپین", en: "Zarpin", unit: "toman", logo: "/brands/zarpin.svg" },
  { id: "talasea", category: "onlineGold", fa: "طلاسی", en: "Talasea", unit: "toman", logo: "/brands/talasea.png" },
  { id: "tabdeal", category: "onlineGold", fa: "تبدیل", en: "Tabdeal", unit: "toman", logo: "/brands/tabdeal.png" },

  { id: "usdt", category: "domestic", fa: "تتر", en: "Tether", unit: "toman", logo: "/brands/tether.svg" },
  { id: "quarter", category: "domestic", fa: "ربع سکه", en: "Quarter coin", unit: "toman", logo: "/brands/quarter.jpg" },
  { id: "half", category: "domestic", fa: "نیم سکه", en: "Half coin", unit: "toman", logo: "/brands/half.jpg" },
  { id: "emami", category: "domestic", fa: "سکه امامی", en: "Emami coin", unit: "toman", logo: "/brands/emami.jpg" },
  { id: "bahar", category: "domestic", fa: "سکه بهار آزادی", en: "Bahar Azadi coin", unit: "toman", logo: "/brands/bahar.jpg" },
  { id: "mesghal", category: "domestic", fa: "مثقال طلا", en: "Gold mesghal", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gold18", category: "domestic", fa: "طلای ۱۸ عیار", en: "18k gold", unit: "toman", logo: "/brands/gold.svg" },
  { id: "gold24", category: "domestic", fa: "طلای ۲۴ عیار", en: "24k gold", unit: "toman", logo: "/brands/gold.svg" },
];

export const MARKET_CATALOG_MAP = Object.fromEntries(
  MARKET_CATALOG.map((item) => [item.id, item]),
) as Record<string, MarketCatalogItem>;

export function marketLabel(id: string, locale: "fa" | "en") {
  const item = MARKET_CATALOG_MAP[id];
  if (!item) return id;
  const name = locale === "fa" ? item.fa : item.en;
  if (item.category !== "goldFunds") return name;
  if (locale === "fa") {
    return name.startsWith("صندوق ") ? name : `صندوق ${name}`;
  }
  return /\bfund\b/i.test(name) ? name : `${name} fund`;
}

export function isMarketId(id: string) {
  return Boolean(MARKET_CATALOG_MAP[id]);
}
