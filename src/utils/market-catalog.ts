import type {
  MarketCatalogItem,
  MarketCategoryId,
  MarketUnit,
} from "@/model/market";
import { IRAN_LEVERAGED_CATALOG, IRAN_STOCK_CATALOG } from "@/utils/iran-markets";

export type { MarketCatalogItem, MarketCategoryId, MarketUnit };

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
  { id: "domestic", fa: "طلا و سکه", en: "Gold & coins" },
  { id: "iranStocks", fa: "سهام بورس ایران", en: "Iran stocks" },
  { id: "iranLeveraged", fa: "صندوق‌های اهرمی بورس ایران", en: "Iran leveraged funds" },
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
  { id: "wbt", category: "crypto", fa: "وایت‌بیت", en: "WhiteBIT Coin", unit: "usd", logo: "/brands/wbt.svg" },
  { id: "usde", category: "crypto", fa: "اتنا یو‌اس‌دی", en: "Ethena USDe", unit: "usd", logo: "/brands/usde.svg" },
  { id: "ada", category: "crypto", fa: "کاردانو", en: "Cardano", unit: "usd", logo: "/brands/ada.svg" },
  { id: "dai", category: "crypto", fa: "دای", en: "Dai", unit: "usd", logo: "/brands/dai.svg" },
  { id: "xlm", category: "crypto", fa: "استلار", en: "Stellar", unit: "usd", logo: "/brands/xlm.svg" },
  { id: "bch", category: "crypto", fa: "بیت‌کوین کش", en: "Bitcoin Cash", unit: "usd", logo: "/brands/bch.svg" },
  { id: "cc", category: "crypto", fa: "کانتون", en: "Canton", unit: "usd", logo: "/brands/cc.svg" },
  { id: "ltc", category: "crypto", fa: "لایت‌کوین", en: "Litecoin", unit: "usd", logo: "/brands/ltc.svg" },
  { id: "rlusd", category: "crypto", fa: "ریپل یو‌اس‌دی", en: "Ripple USD", unit: "usd", logo: "/brands/rlusd.svg" },
  { id: "xaut", category: "crypto", fa: "تتر گلد", en: "Tether Gold", unit: "usd", logo: "/brands/xaut.svg" },
  { id: "near", category: "crypto", fa: "نیر", en: "NEAR Protocol", unit: "usd", logo: "/brands/near.svg" },
  { id: "usdg", category: "crypto", fa: "گلوبال دلار", en: "Global Dollar", unit: "usd", logo: "/brands/usdg.svg" },
  { id: "uni", category: "crypto", fa: "یونی‌سواپ", en: "Uniswap", unit: "usd", logo: "/brands/uni.svg" },
  { id: "avax", category: "crypto", fa: "آوالانچ", en: "Avalanche", unit: "usd", logo: "/brands/avax.svg" },
  { id: "pyusd", category: "crypto", fa: "پی‌پال یو‌اس‌دی", en: "PayPal USD", unit: "usd", logo: "/brands/pyusd.svg" },
  { id: "sui", category: "crypto", fa: "سویی", en: "Sui", unit: "usd", logo: "/brands/sui.svg" },
  { id: "gram", category: "crypto", fa: "گرام", en: "Gram", unit: "usd", logo: "/brands/gram.svg" },
  { id: "hbar", category: "crypto", fa: "هدرا", en: "Hedera", unit: "usd", logo: "/brands/hbar.svg" },
  { id: "usd1", category: "crypto", fa: "یو‌اس‌دی۱", en: "USD1", unit: "usd", logo: "/brands/usd1.svg" },
  { id: "tao", category: "crypto", fa: "بیت‌تنسور", en: "Bittensor", unit: "usd", logo: "/brands/tao.svg" },
  { id: "shib", category: "crypto", fa: "شیبا اینو", en: "Shiba Inu", unit: "usd", logo: "/brands/shib.svg" },
  { id: "cro", category: "crypto", fa: "کرونوس", en: "Cronos", unit: "usd", logo: "/brands/cro.svg" },
  { id: "qnt", category: "crypto", fa: "کوانت", en: "Quant", unit: "usd", logo: "/brands/qnt.svg" },
  { id: "okb", category: "crypto", fa: "اوکی‌بی", en: "OKB", unit: "usd", logo: "/brands/okb.svg" },
  { id: "pepe", category: "crypto", fa: "پپه", en: "Pepe", unit: "usd", logo: "/brands/pepe.svg" },
  { id: "ena", category: "crypto", fa: "اتنا", en: "Ethena", unit: "usd", logo: "/brands/ena.svg" },
  { id: "paxg", category: "crypto", fa: "پکس گلد", en: "PAX Gold", unit: "usd", logo: "/brands/paxg.svg" },
  { id: "usdd", category: "crypto", fa: "یو‌اس‌دی‌دی", en: "USDD", unit: "usd", logo: "/brands/usdd.svg" },
  { id: "vvv", category: "crypto", fa: "ونیس", en: "Venice Token", unit: "usd", logo: "/brands/vvv.svg" },
  { id: "aave", category: "crypto", fa: "آوه", en: "Aave", unit: "usd", logo: "/brands/aave.svg" },
  { id: "jst", category: "crypto", fa: "جاست", en: "JUST", unit: "usd", logo: "/brands/jst.svg" },
  { id: "meme", category: "crypto", fa: "میم‌کور", en: "MemeCore", unit: "usd", logo: "/brands/m.svg" },
  { id: "rain", category: "crypto", fa: "رین", en: "Rain", unit: "usd", logo: "/brands/rain.svg" },
  { id: "htx", category: "crypto", fa: "اچ‌تی‌ایکس", en: "HTX DAO", unit: "usd", logo: "/brands/htx.svg" },
  { id: "morpho", category: "crypto", fa: "مورفو", en: "Morpho", unit: "usd", logo: "/brands/morpho.svg" },

  { id: "sp500", category: "stocks", fa: "S&P 500", en: "S&P 500", unit: "point", logo: "/brands/sp500.svg" },
  { id: "nasdaq", category: "stocks", fa: "نزدک", en: "Nasdaq", unit: "point", logo: "/brands/nasdaq.svg" },
  { id: "aapl", category: "stocks", fa: "اپل", en: "Apple", unit: "usd", logo: "/brands/aapl.svg" },
  { id: "googl", category: "stocks", fa: "سهام گوگل", en: "Google stock", unit: "usd", logo: "/brands/google.svg" },
  { id: "msft", category: "stocks", fa: "مایکروسافت", en: "Microsoft", unit: "usd", logo: "/brands/msft.svg" },
  { id: "nvda", category: "stocks", fa: "سهام انویدیا", en: "NVIDIA stock", unit: "usd", logo: "/brands/nvidia.svg" },
  { id: "amzn", category: "stocks", fa: "آمازون", en: "Amazon", unit: "usd", logo: "/brands/amzn.svg" },
  { id: "spcx", category: "stocks", fa: "اسپیس‌ایکس", en: "SpaceX", unit: "usd", logo: "/brands/spcx.svg" },
  { id: "ant", category: "stocks", fa: "سهام انتروپیک", en: "Anthropic stock", unit: "usd", logo: "/brands/anthropic.svg" },
  { id: "avgo", category: "stocks", fa: "برادکام", en: "Broadcom", unit: "usd", logo: "/brands/avgo.svg" },
  { id: "meta", category: "stocks", fa: "متا", en: "Meta", unit: "usd", logo: "/brands/meta.svg" },
  { id: "tsla", category: "stocks", fa: "تسلا", en: "Tesla", unit: "usd", logo: "/brands/tsla.svg" },
  { id: "lly", category: "stocks", fa: "الی لیلی", en: "Eli Lilly", unit: "usd", logo: "/brands/lly.svg" },
  { id: "brkb", category: "stocks", fa: "برکشایر هاتاوی", en: "Berkshire Hathaway", unit: "usd", logo: "/brands/brkb.svg" },
  { id: "wmt", category: "stocks", fa: "وال‌مارت", en: "Walmart", unit: "usd", logo: "/brands/wmt.svg" },
  { id: "mu", category: "stocks", fa: "میکرون", en: "Micron", unit: "usd", logo: "/brands/mu.svg" },
  { id: "amd", category: "stocks", fa: "ای‌ام‌دی", en: "AMD", unit: "usd", logo: "/brands/amd.svg" },
  { id: "jpm", category: "stocks", fa: "جی‌پی مورگان", en: "JPMorgan", unit: "usd", logo: "/brands/jpm.svg" },
  { id: "v", category: "stocks", fa: "ویزا", en: "Visa", unit: "usd", logo: "/brands/v.svg" },
  { id: "xom", category: "stocks", fa: "اکسون موبیل", en: "ExxonMobil", unit: "usd", logo: "/brands/xom.svg" },
  { id: "jnj", category: "stocks", fa: "جانسون اند جانسون", en: "Johnson & Johnson", unit: "usd", logo: "/brands/jnj.svg" },
  { id: "ma", category: "stocks", fa: "مسترکارت", en: "Mastercard", unit: "usd", logo: "/brands/ma.svg" },
  { id: "csco", category: "stocks", fa: "سیسکو", en: "Cisco", unit: "usd", logo: "/brands/csco.svg" },
  { id: "abbv", category: "stocks", fa: "آب‌وی", en: "AbbVie", unit: "usd", logo: "/brands/abbv.svg" },
  { id: "pltr", category: "stocks", fa: "پالانتیر", en: "Palantir", unit: "usd", logo: "/brands/pltr.svg" },
  { id: "cost", category: "stocks", fa: "کاستکو", en: "Costco", unit: "usd", logo: "/brands/cost.svg" },
  { id: "panw", category: "stocks", fa: "پالو آلتو", en: "Palo Alto Networks", unit: "usd", logo: "/brands/panw.svg" },
  { id: "cvx", category: "stocks", fa: "شورون", en: "Chevron", unit: "usd", logo: "/brands/cvx.svg" },
  { id: "pg", category: "stocks", fa: "پروکتر اند گمبل", en: "Procter & Gamble", unit: "usd", logo: "/brands/pg.svg" },
  { id: "ko", category: "stocks", fa: "کوکاکولا", en: "Coca-Cola", unit: "usd", logo: "/brands/ko.svg" },
  { id: "orcl", category: "stocks", fa: "اوراکل", en: "Oracle", unit: "usd", logo: "/brands/orcl.svg" },
  { id: "ge", category: "stocks", fa: "جی‌ای اروسپیس", en: "GE Aerospace", unit: "usd", logo: "/brands/ge.svg" },
  { id: "mrk", category: "stocks", fa: "مرک", en: "Merck", unit: "usd", logo: "/brands/mrk.svg" },
  { id: "hd", category: "stocks", fa: "هوم دیپو", en: "Home Depot", unit: "usd", logo: "/brands/hd.svg" },
  { id: "bac", category: "stocks", fa: "بانک آمریکا", en: "Bank of America", unit: "usd", logo: "/brands/bac.svg" },
  { id: "intc", category: "stocks", fa: "اینتل", en: "Intel", unit: "usd", logo: "/brands/intc.svg" },
  { id: "unh", category: "stocks", fa: "یونایتدهلث", en: "UnitedHealth", unit: "usd", logo: "/brands/unh.svg" },
  { id: "anet", category: "stocks", fa: "آریستا", en: "Arista Networks", unit: "usd", logo: "/brands/anet.svg" },
  { id: "pm", category: "stocks", fa: "فیلیپ موریس", en: "Philip Morris", unit: "usd", logo: "/brands/pm.svg" },
  { id: "rtx", category: "stocks", fa: "آر‌تی‌اکس", en: "RTX", unit: "usd", logo: "/brands/rtx.svg" },
  { id: "txn", category: "stocks", fa: "تگزاس اینسترومنتس", en: "Texas Instruments", unit: "usd", logo: "/brands/txn.svg" },
  { id: "tmo", category: "stocks", fa: "ترمو فیشر", en: "Thermo Fisher", unit: "usd", logo: "/brands/tmo.svg" },
  { id: "cat", category: "stocks", fa: "کاترپیلار", en: "Caterpillar", unit: "usd", logo: "/brands/cat.svg" },
  { id: "ibm", category: "stocks", fa: "آی‌بی‌ام", en: "IBM", unit: "usd", logo: "/brands/ibm.svg" },
  { id: "crwd", category: "stocks", fa: "کراوداسترایک", en: "CrowdStrike", unit: "usd", logo: "/brands/crwd.svg" },
  { id: "ms", category: "stocks", fa: "مورگان استنلی", en: "Morgan Stanley", unit: "usd", logo: "/brands/ms.svg" },
  { id: "nflx", category: "stocks", fa: "نتفلیکس", en: "Netflix", unit: "usd", logo: "/brands/nflx.svg" },
  { id: "amgn", category: "stocks", fa: "امژن", en: "Amgen", unit: "usd", logo: "/brands/amgn.svg" },
  { id: "amat", category: "stocks", fa: "اپلاید متریالز", en: "Applied Materials", unit: "usd", logo: "/brands/amat.svg" },
  { id: "lrcx", category: "stocks", fa: "لم ریسرچ", en: "Lam Research", unit: "usd", logo: "/brands/lrcx.svg" },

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
  ...IRAN_STOCK_CATALOG,
  ...IRAN_LEVERAGED_CATALOG,
];

export const MARKET_CATALOG_MAP = Object.fromEntries(
  MARKET_CATALOG.map((item) => [item.id, item]),
) as Record<string, MarketCatalogItem>;

export function marketLabel(id: string, locale: "fa" | "en") {
  const item = MARKET_CATALOG_MAP[id];
  if (!item) return id;
  const name = locale === "fa" ? item.fa : item.en;
  if (item.category !== "goldFunds" && item.category !== "iranLeveraged") return name;
  if (locale === "fa") {
    return name.startsWith("صندوق ") ? name : `صندوق ${name}`;
  }
  return /\bfund\b/i.test(name) ? name : `${name} fund`;
}

export function isMarketId(id: string) {
  return Boolean(MARKET_CATALOG_MAP[id]);
}

export function normalizeMarketSearch(value: string) {
  return value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function marketItemMatches(
  item: MarketCatalogItem,
  query: string,
  locale: "fa" | "en",
) {
  const needle = normalizeMarketSearch(query);
  if (!needle) return true;
  const haystack = normalizeMarketSearch(
    [item.fa, item.en, item.keywords ?? "", marketLabel(item.id, locale), item.id].join(" "),
  );
  return haystack.includes(needle);
}
