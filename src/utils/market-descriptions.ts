import type { Locale } from "@/model/constants";
import { MARKET_CATALOG_MAP, type MarketSeedItem } from "@/server/market-seed-catalog";
import { marketLabel } from "@/utils/market-catalog";

type LocalizedText = { fa: string; en: string };

const UNIQUE_DESCRIPTIONS: Record<string, LocalizedText> = {
  btc: {
    fa: "بیت‌کوین اولین و بزرگ‌ترین رمزارز دنیاست و روی شبکه غیرمتمرکز خودش جابه‌جا می‌شود.\nعرضه آن به ۲۱ میلیون واحد محدود است و به همین خاطر گاهی طلای دیجیتال نامیده می‌شود.\nقیمتش به دلار آمریکا نمایش داده می‌شود و نوسان بالایی دارد.\nدر این صفحه قیمت لحظه‌ای و بازدهی یک‌ماهه تا یک‌ساله را می‌بینید.",
    en: "Bitcoin is the first and largest cryptocurrency and moves on its own decentralized network.\nIts supply is capped at 21 million coins, which is why it is sometimes called digital gold.\nThe price is shown in US dollars and can swing sharply.\nThis page shows the live price and returns from one month to one year.",
  },
  eth: {
    fa: "اتریوم شبکه قرارداد هوشمند است و خیلی از اپلیکیشن‌ها و توکن‌ها روی آن ساخته می‌شوند.\nاتر برای پرداخت کارمزد تراکنش و اجرای قراردادها استفاده می‌شود.\nقیمت اتریوم معمولاً با فعالیت شبکه، دیفای و فضای کلی کریپتو حرکت می‌کند.\nقیمت اینجا به دلار آمریکا و بازدهی دوره‌ای نمایش داده می‌شود.",
    en: "Ethereum is a smart-contract network that hosts many apps and tokens.\nEther pays transaction fees and runs those contracts.\nIts price usually follows network activity, DeFi usage, and the broader crypto market.\nThis page shows the dollar price and period returns.",
  },
  crypto_usdt: {
    fa: "تتر یک استیبل‌کوین است که ارزشش معمولاً نزدیک یک دلار آمریکا نگه داشته می‌شود.\nبرای جابه‌جایی سریع بین صرافی‌ها و حفظ ارزش دلاری در بازار کریپتو استفاده می‌شود.\nقیمت جهانی آن معمولاً حول یک دلار نوسان کمی دارد.\nاین آیتم قیمت تتر را به دلار نشان می‌دهد، نه قیمت تومانی بازار ایران.",
    en: "Tether is a stablecoin designed to stay close to one US dollar.\nTraders use it to move value quickly between exchanges and hold dollar exposure in crypto.\nIts global price usually stays near one dollar with small moves.\nThis item shows the dollar quote, not the Iranian toman market price.",
  },
  usdc: {
    fa: "یو‌اس‌دی کوین استیبل‌کوینی است که پشتوانه دلاری دارد و ارزشش نزدیک یک دلار است.\nدر صرافی‌ها و اپلیکیشن‌های مالی برای تسویه و نگهداری ارزش دلاری استفاده می‌شود.\nنوسان آن معمولاً خیلی کمتر از رمزارزهایی مثل بیت‌کوین است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "USD Coin is a dollar-backed stablecoin that aims to stay near one US dollar.\nIt is used on exchanges and finance apps for settlement and dollar storage.\nIts moves are usually much smaller than coins such as Bitcoin.\nThis item is priced in US dollars.",
  },
  bnb: {
    fa: "بایننس کوین توکن بومی اکوسیستم بایننس و شبکه بی‌ان‌بی چین است.\nبرای کارمزد معاملات، خدمات صرافی و فعالیت روی زنجیره استفاده می‌شود.\nقیمتش به وضعیت صرافی بایننس و بازار کلی کریپتو وابسته است.\nقیمت لحظه‌ای و بازدهی دوره‌ای آن به دلار نمایش داده می‌شود.",
    en: "BNB is the native token of the Binance ecosystem and BNB Chain.\nIt is used for trading fees, exchange services, and on-chain activity.\nIts price depends on Binance activity and the broader crypto market.\nThe live price and period returns are shown in US dollars.",
  },
  xrp: {
    fa: "ریپل برای انتقال سریع ارزش بین بانک‌ها و پرداخت‌های فرامرزی طراحی شده است.\nتوکن XRP کارمزد و نقدشوندگی شبکه را تأمین می‌کند.\nقیمت آن به اخبار حقوقی، پذیرش پرداختی و فضای کلی کریپتو حساس است.\nدر این صفحه قیمت دلاری و بازدهی یک‌ماهه تا یک‌ساله دیده می‌شود.",
    en: "XRP is designed for fast value transfer between banks and cross-border payments.\nThe token pays fees and provides liquidity on the network.\nIts price is sensitive to legal news, payment adoption, and the wider crypto market.\nThis page shows the dollar price and returns from one month to one year.",
  },
  sol: {
    fa: "سولانا یک بلاک‌چین سریع با کارمزد پایین است و برای اپلیکیشن‌ها و معاملات پرتعداد استفاده می‌شود.\nتوکن SOL برای کارمزد شبکه و سهام‌گذاری به کار می‌رود.\nقیمتش معمولاً با فعالیت اکوسیستم و نقدشوندگی بازار کریپتو تغییر می‌کند.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Solana is a fast, low-fee blockchain used for apps and high-volume trading.\nSOL pays network fees and is used for staking.\nIts price usually follows ecosystem activity and crypto-market liquidity.\nThe price on this page is shown in US dollars.",
  },
  trx: {
    fa: "ترون شبکه‌ای برای انتقال توکن و اجرای قرارداد هوشمند است و کارمزد نسبتاً پایینی دارد.\nبخش زیادی از جابه‌جایی تتر روی همین شبکه انجام می‌شود.\nتوکن TRX برای کارمزد و منابع شبکه استفاده می‌شود.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "TRON is a network for token transfers and smart contracts with relatively low fees.\nA large share of Tether transfers happens on this chain.\nTRX is used for fees and network resources.\nPrice and returns for this item are shown in US dollars.",
  },
  hype: {
    fa: "هایپرلیکوئید یک صرافی غیرمتمرکز مشتقه است و توکن HYPE به اکوسیستم آن مربوط می‌شود.\nکاربران روی این پلتفرم قراردادهای آتی و معاملات اهرمی انجام می‌دهند.\nقیمت توکن به حجم معاملات، کارمزدها و فضای کلی کریپتو وابسته است.\nاین آیتم قیمت دلاری و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Hyperliquid is a decentralized derivatives exchange, and HYPE is tied to that ecosystem.\nUsers trade futures and leveraged contracts on the platform.\nThe token price depends on trading volume, fees, and the broader crypto market.\nThis item shows the dollar price and period returns.",
  },
  zec: {
    fa: "زی‌کش رمزارزی با تمرکز روی حریم خصوصی تراکنش‌هاست.\nکاربر می‌تواند بین تراکنش شفاف و محافظت‌شده انتخاب کند.\nقیمتش معمولاً با تقاضای حریم خصوصی و فضای کلی بازار کریپتو حرکت می‌کند.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Zcash is a cryptocurrency focused on transaction privacy.\nUsers can choose transparent or shielded transfers.\nIts price usually follows privacy demand and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  leo: {
    fa: "لئو توکن صرافی بیت‌فینکس است و برای تخفیف کارمزد و خدمات همان اکوسیستم استفاده می‌شود.\nعرضه و بازخرید آن به سیاست‌های بیت‌فینکس وابسته است.\nنوسانش معمولاً کمتر از رمزارزهای پرمعامله‌تر است، اما نقدشوندگی محدودتری دارد.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "LEO is the Bitfinex exchange token and is used for fee discounts and ecosystem services.\nIts supply and buybacks depend on Bitfinex policy.\nMoves are often smaller than high-volume coins, but liquidity is thinner.\nThis item is priced in US dollars.",
  },
  doge: {
    fa: "دوج‌کوین در ابتدا یک رمزارز شوخی بود و بعد به خاطر جامعه کاربری و پرداخت‌های خرد معروف شد.\nعرضه آن تورمی است و سقف ثابتی مثل بیت‌کوین ندارد.\nقیمتش معمولاً به فضای شبکه‌های اجتماعی و موج‌های بازار کریپتو حساس است.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Dogecoin started as a joke coin and later became popular for community use and small payments.\nIts supply is inflationary and has no Bitcoin-style hard cap.\nThe price is often sensitive to social media and crypto-market waves.\nPrice and returns here are shown in US dollars.",
  },
  usds: {
    fa: "یو‌اس‌دی‌اس استیبل‌کوینی وابسته به اکوسیستم اسکای/میکر است و ارزشش نزدیک دلار نگه داشته می‌شود.\nبرای وام‌دهی، نقدشوندگی و جابه‌جایی ارزش در دیفای استفاده می‌شود.\nنوسان آن معمولاً کم است، مگر در فشارهای نقدینگی بازار.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "USDS is a stablecoin in the Sky/Maker ecosystem and aims to stay near one dollar.\nIt is used for lending, liquidity, and moving value in DeFi.\nMoves are usually small unless market liquidity is under stress.\nThis item is priced in US dollars.",
  },
  xmr: {
    fa: "مونرو رمزارزی با تمرکز قوی روی ناشناس بودن فرستنده، گیرنده و مبلغ است.\nتراکنش‌های آن به‌صورت پیش‌فرض خصوصی هستند.\nقیمتش به تقاضای حریم خصوصی، مقررات و نقدشوندگی صرافی‌ها وابسته است.\nقیمت لحظه‌ای و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Monero is a cryptocurrency with strong privacy for sender, receiver, and amount.\nIts transactions are private by default.\nThe price depends on privacy demand, regulation, and exchange liquidity.\nLive price and period returns are shown in US dollars.",
  },
  link: {
    fa: "چین‌لینک شبکه اوراکل است و داده دنیای واقعی را به قراردادهای هوشمند می‌رساند.\nتوکن LINK برای پرداخت خدمات داده و امنیت شبکه استفاده می‌شود.\nقیمتش معمولاً با رشد دیفای و تقاضای داده روی زنجیره حرکت می‌کند.\nاین آیتم قیمت دلاری و بازدهی یک‌ماهه تا یک‌ساله را نشان می‌دهد.",
    en: "Chainlink is an oracle network that brings real-world data to smart contracts.\nLINK pays for data services and network security.\nIts price usually follows DeFi growth and on-chain data demand.\nThis item shows the dollar price and returns from one month to one year.",
  },
  wbt: {
    fa: "وایت‌بیت کوین توکن صرافی وایت‌بیت است و در خدمات همان اکوسیستم استفاده می‌شود.\nکاربرد آن بیشتر به کارمزد، محصولات صرافی و برنامه‌های وفاداری مربوط است.\nقیمتش به حجم معاملات صرافی و فضای کلی کریپتو وابسته است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "WhiteBIT Coin is the exchange token of WhiteBIT and is used in that ecosystem.\nIts main uses are fees, exchange products, and loyalty programs.\nThe price depends on exchange volume and the broader crypto market.\nThis item is priced in US dollars.",
  },
  usde: {
    fa: "اتنا یو‌اس‌دی استیبل‌کوین مصنوعی اکوسیستم اتناست و ارزشش نزدیک دلار هدف‌گذاری شده است.\nسازوکار آن به پوشش ریسک و بازار مشتقه وابسته است.\nدر شرایط عادی نوسان کمی دارد، اما ریسک ساختاری بیشتری از استیبل‌کوین‌های بانکی دارد.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Ethena USDe is a synthetic stablecoin in the Ethena ecosystem and targets a dollar peg.\nIts mechanism depends on hedging and derivatives markets.\nMoves are usually small in normal conditions, but structural risk is higher than bank-backed stables.\nThe price here is shown in US dollars.",
  },
  ada: {
    fa: "کاردانو بلاک‌چینی با تمرکز روی پژوهش دانشگاهی و قرارداد هوشمند است.\nتوکن ADA برای کارمزد، سهام‌گذاری و حاکمیت شبکه استفاده می‌شود.\nقیمتش معمولاً با پیشرفت اکوسیستم و فضای کلی کریپتو تغییر می‌کند.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Cardano is a blockchain focused on research-driven design and smart contracts.\nADA is used for fees, staking, and network governance.\nIts price usually follows ecosystem progress and the broader crypto market.\nPrice and returns for this item are shown in US dollars.",
  },
  dai: {
    fa: "دای استیبل‌کوین غیرمتمرکز اکوسیستم میکر/اسکای است و ارزشش نزدیک یک دلار نگه داشته می‌شود.\nبا وثیقه رمزارزی ساخته می‌شود و در دیفای کاربرد زیادی دارد.\nنوسان آن معمولاً کم است، مگر در بحران نقدینگی.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Dai is a decentralized stablecoin in the Maker/Sky ecosystem and aims to stay near one dollar.\nIt is created against crypto collateral and widely used in DeFi.\nMoves are usually small unless liquidity is stressed.\nThis item is priced in US dollars.",
  },
  xlm: {
    fa: "استلار برای پرداخت سریع و ارزان، به‌ویژه حواله‌های فرامرزی، طراحی شده است.\nتوکن XLM کارمزد شبکه را می‌پردازد و از اسپم جلوگیری می‌کند.\nقیمتش به پذیرش پرداختی و فضای کلی کریپتو وابسته است.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Stellar is designed for fast, cheap payments, especially cross-border transfers.\nXLM pays network fees and helps prevent spam.\nIts price depends on payment adoption and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  bch: {
    fa: "بیت‌کوین کش از بیت‌کوین جدا شد تا بلوک بزرگ‌تر و پرداخت روزمره‌تری داشته باشد.\nهدف اصلی آن انتقال ارزش با کارمزد پایین‌تر است.\nقیمتش معمولاً با روند بیت‌کوین و نقدشوندگی بازار حرکت می‌کند.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Bitcoin Cash split from Bitcoin to allow larger blocks and more everyday payments.\nIts main goal is lower-fee value transfer.\nThe price usually follows Bitcoin’s trend and market liquidity.\nPrice and returns here are shown in US dollars.",
  },
  cc: {
    fa: "کانتون شبکه‌ای برای دارایی‌ها و تسویه نهادی با حفظ حریم خصوصی است.\nتمرکز آن بیشتر روی بازارهای مالی سنتی و توکن‌سازی دارایی است.\nقیمت توکن به پذیرش نهادی و فعالیت شبکه وابسته است.\nاین آیتم قیمت دلاری و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Canton is a privacy-preserving network for institutional assets and settlement.\nIts focus is traditional finance and asset tokenization.\nThe token price depends on institutional adoption and network activity.\nThis item shows the dollar price and period returns.",
  },
  ltc: {
    fa: "لایت‌کوین یکی از قدیمی‌ترین رمزارزهاست و برای پرداخت سریع‌تر از بیت‌کوین ساخته شد.\nزمان ساخت بلوک کوتاه‌تری دارد و کارمزد معمولاً پایین است.\nقیمتش اغلب با روند کلی بازار کریپتو و بیت‌کوین حرکت می‌کند.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Litecoin is one of the oldest cryptocurrencies and was built for faster payments than Bitcoin.\nIt has a shorter block time and usually low fees.\nThe price often follows Bitcoin and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  rlusd: {
    fa: "ریپل یو‌اس‌دی استیبل‌کوین دلاری اکوسیستم ریپل است و ارزشش نزدیک یک دلار هدف‌گذاری شده است.\nبرای پرداخت، تسویه و نقدشوندگی در همان شبکه استفاده می‌شود.\nنوسان آن معمولاً کم است و بیشتر نقش وسیله مبادله دارد.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Ripple USD is a dollar stablecoin in the Ripple ecosystem and targets a one-dollar peg.\nIt is used for payments, settlement, and liquidity on that network.\nMoves are usually small, and it mainly acts as a medium of exchange.\nThis item is priced in US dollars.",
  },
  xaut: {
    fa: "تتر گلد توکنی است که هر واحد آن نماینده مقدار مشخصی طلای فیزیکی است.\nقیمتش معمولاً نزدیک قیمت جهانی طلا حرکت می‌کند.\nبرای نگهداری طلا به‌صورت دیجیتال و قابل انتقال روی زنجیره استفاده می‌شود.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Tether Gold is a token where each unit represents a set amount of physical gold.\nIts price usually tracks the global gold price.\nIt is used to hold gold digitally and move it on-chain.\nThe price here is shown in US dollars.",
  },
  near: {
    fa: "نیر پروتکل یک بلاک‌چین مقیاس‌پذیر برای اپلیکیشن‌های غیرمتمرکز است.\nتوکن NEAR برای کارمزد، سهام‌گذاری و امنیت شبکه استفاده می‌شود.\nقیمتش با فعالیت توسعه‌دهندگان و فضای کلی کریپتو تغییر می‌کند.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "NEAR Protocol is a scalable blockchain for decentralized apps.\nNEAR pays fees, supports staking, and helps secure the network.\nIts price follows developer activity and the broader crypto market.\nPrice and returns for this item are shown in US dollars.",
  },
  usdg: {
    fa: "گلوبال دلار استیبل‌کوینی با هدف حفظ ارزش نزدیک یک دلار آمریکاست.\nبرای تسویه و نگهداری ارزش دلاری در بازار کریپتو استفاده می‌شود.\nنوسان آن معمولاً خیلی کمتر از رمزارزهای پرریسک است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Global Dollar is a stablecoin that aims to stay close to one US dollar.\nIt is used for settlement and dollar storage in crypto markets.\nIts moves are usually much smaller than riskier coins.\nThis item is priced in US dollars.",
  },
  uni: {
    fa: "یونی‌سواپ یکی از بزرگ‌ترین صرافی‌های غیرمتمرکز است و توکن UNI نقش حاکمیتی دارد.\nکاربران بدون واسطه متمرکز توکن‌ها را با استخر نقدینگی مبادله می‌کنند.\nقیمت UNI معمولاً با حجم معاملات صرافی و فضای دیفای حرکت می‌کند.\nقیمت لحظه‌ای و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Uniswap is one of the largest decentralized exchanges, and UNI is its governance token.\nUsers swap tokens through liquidity pools without a centralized broker.\nUNI’s price usually follows exchange volume and DeFi activity.\nLive price and period returns are shown in US dollars.",
  },
  avax: {
    fa: "آوالانچ بلاک‌چینی برای قرارداد هوشمند و زیرشبکه‌های سفارشی است.\nتوکن AVAX برای کارمزد، سهام‌گذاری و امنیت شبکه استفاده می‌شود.\nقیمتش معمولاً با رشد اپلیکیشن‌ها و نقدشوندگی بازار کریپتو تغییر می‌کند.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Avalanche is a blockchain for smart contracts and custom subnets.\nAVAX pays fees, supports staking, and helps secure the network.\nIts price usually follows app growth and crypto-market liquidity.\nThis item is priced in US dollars.",
  },
  pyusd: {
    fa: "پی‌پال یو‌اس‌دی استیبل‌کوین دلاری پی‌پال است و ارزشش نزدیک یک دلار نگه داشته می‌شود.\nهدف آن اتصال پرداخت‌های روزمره به بازار کریپتو است.\nنوسان آن معمولاً کم است و بیشتر نقش وسیله پرداخت و تسویه دارد.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "PayPal USD is PayPal’s dollar stablecoin and aims to stay near one dollar.\nIt is meant to connect everyday payments with crypto markets.\nMoves are usually small, and it mainly acts as a payment and settlement asset.\nThe price here is shown in US dollars.",
  },
  sui: {
    fa: "سویی بلاک‌چینی با تمرکز روی سرعت بالا و تجربه کاربری اپلیکیشن‌هاست.\nتوکن SUI برای کارمزد، سهام‌گذاری و حاکمیت شبکه استفاده می‌شود.\nقیمتش با رشد اکوسیستم و فضای کلی کریپتو حرکت می‌کند.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Sui is a blockchain focused on high speed and app user experience.\nSUI is used for fees, staking, and network governance.\nIts price follows ecosystem growth and the broader crypto market.\nPrice and returns for this item are shown in US dollars.",
  },
  gram: {
    fa: "گرام توکن شبکه تون است که برای پیام‌رسان و اپلیکیشن‌های روی همان اکوسیستم استفاده می‌شود.\nکاربرد آن شامل کارمزد، پرداخت داخل شبکه و خدمات غیرمتمرکز است.\nقیمتش به پذیرش کاربران و فضای کلی کریپتو وابسته است.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Gram is the token of the TON network, used across its messenger and app ecosystem.\nUses include fees, in-network payments, and decentralized services.\nThe price depends on user adoption and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  hbar: {
    fa: "هدرا شبکه توزیع‌شده‌ای با ساختار هش‌گراف است و برای اپلیکیشن‌های سازمانی استفاده می‌شود.\nتوکن HBAR کارمزد شبکه و امنیت آن را تأمین می‌کند.\nقیمتش معمولاً با پذیرش سازمانی و فضای کلی کریپتو تغییر می‌کند.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Hedera is a distributed network built on hashgraph and used for enterprise apps.\nHBAR pays network fees and supports security.\nIts price usually follows enterprise adoption and the broader crypto market.\nPrice and returns here are shown in US dollars.",
  },
  usd1: {
    fa: "یو‌اس‌دی۱ استیبل‌کوینی با هدف حفظ ارزش نزدیک یک دلار آمریکاست.\nبرای نگهداری ارزش دلاری و تسویه در بازار کریپتو استفاده می‌شود.\nنوسان آن معمولاً کم است و نقش دارایی پرریسک ندارد.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "USD1 is a stablecoin that aims to stay close to one US dollar.\nIt is used to hold dollar value and settle trades in crypto markets.\nMoves are usually small, and it is not meant to behave like a risk asset.\nThis item is priced in US dollars.",
  },
  tao: {
    fa: "بیت‌تنسور شبکه‌ای برای بازار غیرمتمرکز هوش مصنوعی است.\nتوکن TAO به مشارکت مدل‌ها و امنیت همین شبکه مربوط می‌شود.\nقیمتش به تقاضای هوش مصنوعی غیرمتمرکز و فضای کلی کریپتو حساس است.\nقیمت لحظه‌ای و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Bittensor is a network for a decentralized artificial-intelligence market.\nTAO is tied to model participation and network security.\nIts price is sensitive to demand for decentralized AI and the broader crypto market.\nLive price and period returns are shown in US dollars.",
  },
  shib: {
    fa: "شیبا اینو یک میم‌کوین روی شبکه اتریوم است و جامعه کاربری بزرگی دارد.\nعرضه آن بسیار زیاد است و قیمت هر واحد معمولاً خیلی کوچک نمایش داده می‌شود.\nنوسانش بالاست و بیشتر به فضای شبکه‌های اجتماعی و موج بازار وابسته است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Shiba Inu is an Ethereum meme coin with a large community.\nSupply is very large, so the unit price is usually shown as a tiny number.\nVolatility is high and often follows social media and market waves.\nThis item is priced in US dollars.",
  },
  cro: {
    fa: "کرونوس توکن اکوسیستم کریپتو دات کام و شبکه کرونوس است.\nبرای کارمزد، خدمات صرافی و فعالیت روی زنجیره استفاده می‌شود.\nقیمتش به حجم معاملات صرافی و فضای کلی کریپتو وابسته است.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Cronos is the token of the Crypto.com ecosystem and Cronos chain.\nIt is used for fees, exchange services, and on-chain activity.\nThe price depends on exchange volume and the broader crypto market.\nPrice and returns here are shown in US dollars.",
  },
  qnt: {
    fa: "کوانت روی اتصال شبکه‌های بلاک‌چینی و سیستم‌های بانکی تمرکز دارد.\nتوکن QNT برای دسترسی به خدمات اورلجر استفاده می‌شود.\nقیمتش معمولاً با اخبار همکاری سازمانی و فضای کلی کریپتو حرکت می‌کند.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Quant focuses on connecting blockchains with banking and enterprise systems.\nQNT is used to access Overledger services.\nIts price usually follows enterprise partnership news and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  okb: {
    fa: "اوکی‌بی توکن صرافی اوکی‌اکس است و در خدمات همان اکوسیستم استفاده می‌شود.\nکاربرد آن شامل تخفیف کارمزد و محصولات صرافی است.\nقیمتش به حجم معاملات اوکی‌اکس و فضای کلی کریپتو وابسته است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "OKB is the OKX exchange token and is used across that ecosystem.\nUses include fee discounts and exchange products.\nThe price depends on OKX trading volume and the broader crypto market.\nThis item is priced in US dollars.",
  },
  pepe: {
    fa: "پپه یک میم‌کوین روی اتریوم است و ارزشش بیشتر از فضای جامعه کاربری می‌آید.\nکاربرد بنیادی محدودی دارد و نوسان قیمتش معمولاً خیلی بالاست.\nحرکت آن اغلب با موج‌های کوتاه‌مدت بازار کریپتو هم‌زمان می‌شود.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Pepe is an Ethereum meme coin whose value comes mainly from community attention.\nIt has limited fundamental use and usually very high price swings.\nMoves often line up with short-term crypto-market waves.\nPrice and returns here are shown in US dollars.",
  },
  ena: {
    fa: "اتنا توکن حاکمیتی اکوسیستم اتنا و استیبل‌کوین USDe است.\nدارندگان می‌توانند در تصمیم‌های پروتکل و مشوق‌ها نقش داشته باشند.\nقیمت ENA به رشد USDe، درآمد پروتکل و فضای دیفای وابسته است.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "Ethena is the governance token of the Ethena ecosystem and the USDe stablecoin.\nHolders can take part in protocol decisions and incentives.\nENA’s price depends on USDe growth, protocol revenue, and DeFi activity.\nThe live price is shown in US dollars.",
  },
  paxg: {
    fa: "پکس گلد توکنی با پشتوانه طلای فیزیکی است و هر واحد نماینده مقدار مشخصی طلاست.\nقیمتش معمولاً نزدیک قیمت جهانی طلا حرکت می‌کند.\nبرای نگهداری طلا به‌صورت دیجیتال و قابل انتقال استفاده می‌شود.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "PAX Gold is backed by physical gold, and each unit represents a set amount of gold.\nIts price usually tracks the global gold price.\nIt is used to hold gold digitally and move it on-chain.\nThis item is priced in US dollars.",
  },
  usdd: {
    fa: "یو‌اس‌دی‌دی استیبل‌کوینی در اکوسیستم ترون است و ارزشش نزدیک دلار هدف‌گذاری شده است.\nبرای وام‌دهی و جابه‌جایی ارزش در همان شبکه استفاده می‌شود.\nنوسان آن معمولاً کم است، اما ریسک سازوکار پشتوانه را دارد.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "USDD is a stablecoin in the TRON ecosystem and targets a dollar peg.\nIt is used for lending and moving value on that network.\nMoves are usually small, but the backing mechanism still carries risk.\nThe price here is shown in US dollars.",
  },
  vvv: {
    fa: "ونیس توکن پلتفرم هوش مصنوعی غیرمتمرکز ونیز است.\nکاربرد آن به دسترسی خدمات، مشوق‌ها و حاکمیت همان اکوسیستم مربوط می‌شود.\nقیمتش به تقاضای هوش مصنوعی و فضای کلی کریپتو وابسته است.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Venice Token belongs to the Venice decentralized AI platform.\nUses include service access, incentives, and ecosystem governance.\nThe price depends on AI demand and the broader crypto market.\nPrice and returns for this item are shown in US dollars.",
  },
  aave: {
    fa: "آوه پروتکل وام‌دهی غیرمتمرکز است و کاربران می‌توانند دارایی قرض بدهند یا بگیرند.\nتوکن AAVE نقش حاکمیتی و ایمنی پروتکل را دارد.\nقیمتش معمولاً با حجم وام‌دهی و فضای دیفای حرکت می‌کند.\nقیمت لحظه‌ای و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Aave is a decentralized lending protocol where users can lend or borrow assets.\nAAVE is used for governance and protocol safety.\nIts price usually follows lending volume and DeFi activity.\nLive price and period returns are shown in US dollars.",
  },
  jst: {
    fa: "جاست توکن حاکمیتی اکوسیستم JUST روی شبکه ترون است.\nاین اکوسیستم خدماتی مثل وام‌دهی و استیبل‌کوین را پوشش می‌دهد.\nقیمت JST به فعالیت دیفای ترون و فضای کلی کریپتو وابسته است.\nقیمت این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "JUST is the governance token of the JUST ecosystem on TRON.\nThat ecosystem covers services such as lending and stablecoins.\nJST’s price depends on TRON DeFi activity and the broader crypto market.\nThis item is priced in US dollars.",
  },
  meme: {
    fa: "میم‌کور پروژه‌ای در فضای میم‌کوین و جامعه کاربری کریپتو است.\nارزش توکن بیشتر به توجه بازار و نقدشوندگی وابسته است تا کاربرد بنیادی.\nنوسان قیمت معمولاً بالاست و حرکت‌ها کوتاه‌مدت هستند.\nقیمت اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "MemeCore is a project in the meme-coin and crypto-community space.\nToken value depends more on market attention and liquidity than on fundamental use.\nPrice swings are usually large and moves are often short-lived.\nThe price here is shown in US dollars.",
  },
  rain: {
    fa: "رین یک رمزارز بازار کریپتو است و قیمتش در صرافی‌ها به دلار معامله می‌شود.\nمثل بیشتر توکن‌های کوچک‌تر، نقدشوندگی و اخبار پروژه روی قیمت اثر زیادی دارد.\nنوسان آن می‌تواند بیشتر از رمزارزهای بزرگ باشد.\nقیمت و بازدهی این آیتم به دلار آمریکا نمایش داده می‌شود.",
    en: "Rain is a crypto-market token quoted in US dollars on exchanges.\nLike many smaller tokens, liquidity and project news can move the price a lot.\nVolatility can be higher than that of large cryptocurrencies.\nPrice and returns for this item are shown in US dollars.",
  },
  htx: {
    fa: "اچ‌تی‌ایکس توکن اکوسیستم صرافی HTX است و در خدمات همان پلتفرم استفاده می‌شود.\nکاربرد آن بیشتر به کارمزد، مشوق‌ها و محصولات صرافی مربوط است.\nقیمتش به حجم معاملات HTX و فضای کلی کریپتو وابسته است.\nقیمت لحظه‌ای آن به دلار آمریکا نمایش داده می‌شود.",
    en: "HTX DAO is tied to the HTX exchange ecosystem and its platform services.\nUses are mainly fees, incentives, and exchange products.\nThe price depends on HTX trading volume and the broader crypto market.\nThe live price is shown in US dollars.",
  },
  morpho: {
    fa: "مورفو پروتکل وام‌دهی غیرمتمرکز است و روی بهینه‌سازی نرخ بهره تمرکز دارد.\nتوکن MORPHO نقش حاکمیتی در همین پروتکل دارد.\nقیمتش معمولاً با رشد وام‌دهی و فضای دیفای حرکت می‌کند.\nقیمت و بازدهی اینجا به دلار آمریکا نمایش داده می‌شود.",
    en: "Morpho is a decentralized lending protocol focused on better interest rates.\nMORPHO is the governance token of that protocol.\nIts price usually follows lending growth and DeFi activity.\nPrice and returns here are shown in US dollars.",
  },

  sp500: {
    fa: "اس‌اندپی ۵۰۰ شاخص ۵۰۰ شرکت بزرگ بورسی آمریکاست و نمای کلی بازار سهام آمریکا را نشان می‌دهد.\nخود شاخص قابل خرید مستقیم نیست و معمولاً از طریق صندوق یا قرارداد دنبال می‌شود.\nحرکت آن به سود شرکت‌ها، نرخ بهره و وضعیت اقتصاد آمریکا وابسته است.\nاین آیتم سطح شاخص را به‌صورت امتیاز و بازدهی دوره‌ای نشان می‌دهد.",
    en: "The S&P 500 tracks 500 large US companies and is a broad view of the US stock market.\nThe index itself is not bought directly; funds or contracts usually track it.\nMoves depend on company earnings, interest rates, and the US economy.\nThis item shows the index level in points and period returns.",
  },
  nasdaq: {
    fa: "نزدک شاخص بازار سهام شرکت‌های فناوری و رشدی آمریکاست.\nوزن بالایی از شرکت‌های بزرگ تکنولوژی در حرکت آن نقش دارند.\nمعمولاً نوسانش از شاخص‌های گسترده‌تر بیشتر است.\nاین آیتم سطح شاخص را به‌صورت امتیاز نمایش می‌دهد.",
    en: "Nasdaq is the US stock index weighted toward technology and growth companies.\nLarge tech firms have a big effect on its moves.\nIt is usually more volatile than broader market indexes.\nThis item shows the index level in points.",
  },
  aapl: {
    fa: "اپل شرکت سخت‌افزار و خدمات مصرفی است و آیفون، مک و سرویس‌هایی مثل اپ‌استور دارد.\nدرآمدش به فروش دستگاه، خدمات اشتراکی و بازار جهانی وابسته است.\nسهم آن در بورس آمریکا به دلار معامله می‌شود.\nدر این صفحه قیمت لحظه‌ای و بازدهی یک‌ماهه تا یک‌ساله را می‌بینید.",
    en: "Apple makes consumer hardware and services, including iPhone, Mac, and the App Store.\nRevenue depends on device sales, subscriptions, and global demand.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and returns from one month to one year.",
  },
  googl: {
    fa: "گوگل شرکت مادر آلفابت است و جستجو، یوتیوب، اندروید و خدمات ابری دارد.\nبخش بزرگی از درآمد آن از تبلیغات دیجیتال می‌آید.\nسهم گوگل در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای آن در همین صفحه نمایش داده می‌شود.",
    en: "Google is Alphabet’s core business, covering Search, YouTube, Android, and cloud services.\nA large share of revenue comes from digital advertising.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  msft: {
    fa: "مایکروسافت در نرم‌افزار، رایانش ابری آزور، ویندوز و ابزارهای سازمانی فعالیت دارد.\nرشد آن معمولاً به فروش ابر، آفیس و محصولات هوش مصنوعی وابسته است.\nسهم مایکروسافت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Microsoft works in software, Azure cloud computing, Windows, and enterprise tools.\nGrowth usually depends on cloud, Office, and AI product sales.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  nvda: {
    fa: "انویدیا سازنده پردازنده‌های گرافیکی و شتاب‌دهنده‌های هوش مصنوعی است.\nتقاضای مراکز داده و آموزش مدل‌های هوش مصنوعی روی فروش آن اثر زیادی دارد.\nسهم انویدیا در بورس آمریکا به دلار معامله می‌شود و نوسان بالایی دارد.\nقیمت و بازدهی دوره‌ای آن در همین صفحه دیده می‌شود.",
    en: "NVIDIA makes graphics processors and AI accelerators.\nData-center demand and AI model training have a large effect on sales.\nThe stock trades in US dollars and can be highly volatile.\nPrice and period returns are shown on this page.",
  },
  amzn: {
    fa: "آمازون در خرده‌فروشی آنلاین، رایانش ابری AWS و خدمات لجستیک فعالیت دارد.\nسود آن معمولاً به حاشیه AWS و کارایی فروشگاه وابسته است.\nسهم آمازون در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی یک‌ماهه تا یک‌ساله را نشان می‌دهد.",
    en: "Amazon operates online retail, AWS cloud computing, and logistics services.\nProfit usually depends on AWS margins and store efficiency.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and returns from one month to one year.",
  },
  spcx: {
    fa: "اسپیس‌ایکس شرکت هوافضا و پرتاب ماهواره است و روی حمل فضایی و اینترنت ماهواره‌ای کار می‌کند.\nارزش آن به قراردادهای پرتاب، استارلینک و برنامه‌های فضایی وابسته است.\nاین آیتم قیمت سهم را به دلار آمریکا نشان می‌دهد.\nبازدهی یک‌ماهه تا یک‌ساله هم در همین صفحه آمده است.",
    en: "SpaceX is an aerospace company working on launches and satellite internet.\nIts value depends on launch contracts, Starlink, and space programs.\nThis item shows the share price in US dollars.\nReturns from one month to one year are also on this page.",
  },
  ant: {
    fa: "انتروپیک شرکت هوش مصنوعی است و مدل‌های زبانی مثل کلود را توسعه می‌دهد.\nارزش آن به رشد محصولات سازمانی، قراردادهای ابری و رقابت هوش مصنوعی وابسته است.\nاین آیتم قیمت سهم را به دلار آمریکا نشان می‌دهد.\nبازدهی دوره‌ای آن در همین صفحه نمایش داده می‌شود.",
    en: "Anthropic is an AI company that develops language models such as Claude.\nIts value depends on enterprise product growth, cloud deals, and AI competition.\nThis item shows the share price in US dollars.\nPeriod returns are shown on this page.",
  },
  avgo: {
    fa: "برادکام در تراشه‌های شبکه، زیرساخت داده و نرم‌افزار سازمانی فعالیت دارد.\nفروش آن به مراکز داده، ارتباطات و مشتریان بزرگ فناوری وابسته است.\nسهم برادکام در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Broadcom works in networking chips, data infrastructure, and enterprise software.\nSales depend on data centers, communications, and large tech customers.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  meta: {
    fa: "متا مالک فیسبوک، اینستاگرام و واتس‌اپ است و درآمد اصلی‌اش از تبلیغات می‌آید.\nهزینه‌های هوش مصنوعی و واقعیت مجازی روی سود آن اثر دارد.\nسهم متا در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Meta owns Facebook, Instagram, and WhatsApp, and most revenue comes from advertising.\nAI and virtual-reality spending affect its profit.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  tsla: {
    fa: "تسلا خودرو برقی، ذخیره انرژی و نرم‌افزار رانندگی تولید می‌کند.\nقیمت سهم معمولاً به تحویل خودرو، حاشیه سود و انتظارات فناوری وابسته است.\nنوسان آن اغلب بیشتر از خودروسازان سنتی است.\nقیمت و بازدهی دوره‌ای به دلار آمریکا نمایش داده می‌شود.",
    en: "Tesla makes electric vehicles, energy storage, and driving software.\nThe share price usually depends on deliveries, margins, and technology expectations.\nVolatility is often higher than at traditional automakers.\nPrice and period returns are shown in US dollars.",
  },
  lly: {
    fa: "الی لیلی شرکت داروسازی است و در داروهای دیابت، چاقی و بیماری‌های تخصصی فعال است.\nفروش داروهای جدید و تأیید نهادهای سلامت روی سهم اثر زیادی دارد.\nسهم الی لیلی در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Eli Lilly is a drugmaker focused on diabetes, obesity, and specialty medicines.\nNew drug sales and health-regulator approvals have a large effect on the stock.\nThe shares trade in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  brkb: {
    fa: "برکشایر هاتاوی هلدینگ سرمایه‌گذاری وارن بافت است و در بیمه، راه‌آهن و سهام شرکت‌ها حضور دارد.\nارزش آن به عملکرد شرکت‌های تابعه و پرتفوی سرمایه‌گذاری وابسته است.\nسهم کلاس B در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Berkshire Hathaway is Warren Buffett’s holding company, with insurance, rail, and stock investments.\nIts value depends on subsidiaries and the investment portfolio.\nClass B shares trade in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  wmt: {
    fa: "وال‌مارت بزرگ‌ترین خرده‌فروش زنجیره‌ای دنیاست و فروشگاه و تجارت آنلاین دارد.\nسود آن به حجم فروش، حاشیه کالا و هزینه‌های لجستیک وابسته است.\nسهم وال‌مارت معمولاً نوسان کمتری از سهام رشدی دارد.\nقیمت لحظه‌ای به دلار آمریکا نمایش داده می‌شود.",
    en: "Walmart is the world’s largest chain retailer, with stores and online sales.\nProfit depends on sales volume, merchandise margins, and logistics costs.\nThe stock usually swings less than growth shares.\nThe live price is shown in US dollars.",
  },
  mu: {
    fa: "میکرون سازنده حافظه DRAM و فلش است و به بازار نیمه‌هادی وابسته است.\nقیمت حافظه و تقاضای مراکز داده روی فروش آن اثر مستقیم دارد.\nسهم میکرون در بورس آمریکا به دلار معامله می‌شود و چرخه‌ای است.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Micron makes DRAM and flash memory and depends on the semiconductor cycle.\nMemory prices and data-center demand have a direct effect on sales.\nThe stock trades in US dollars and is cyclical.\nThis page shows the price and period returns.",
  },
  amd: {
    fa: "ای‌ام‌دی پردازنده، کارت گرافیک و تراشه مراکز داده تولید می‌کند.\nرقابت با اینتل و انویدیا و تقاضای هوش مصنوعی روی فروش آن اثر دارد.\nسهم AMD در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "AMD makes processors, graphics chips, and data-center silicon.\nCompetition with Intel and NVIDIA, plus AI demand, affects sales.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  jpm: {
    fa: "جی‌پی مورگان یکی از بزرگ‌ترین بانک‌های آمریکاست و خدمات بانکی، سرمایه‌گذاری و پرداخت دارد.\nسود آن به نرخ بهره، کیفیت وام‌ها و فعالیت بازار سرمایه وابسته است.\nسهم بانک در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "JPMorgan is one of the largest US banks, with banking, investment, and payments businesses.\nProfit depends on interest rates, loan quality, and capital-market activity.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  v: {
    fa: "ویزا شبکه پرداخت کارتی است و از هر تراکنش کارمزد می‌گیرد.\nدرآمدش به حجم خرید مصرف‌کننده و پرداخت‌های فرامرزی وابسته است.\nخود ویزا معمولاً ریسک اعتباری وام بانکی را ندارد.\nقیمت سهم به دلار آمریکا نمایش داده می‌شود.",
    en: "Visa runs a card-payment network and earns a fee on transactions.\nRevenue depends on consumer spending and cross-border payments.\nVisa itself usually does not carry bank-loan credit risk.\nThe share price is shown in US dollars.",
  },
  xom: {
    fa: "اکسون موبیل شرکت نفت و گاز یکپارچه است و از اکتشاف تا پالایش فعالیت دارد.\nسود آن به قیمت نفت، گاز و حاشیه پالایش وابسته است.\nسهم اکسون در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "ExxonMobil is an integrated oil and gas company, from exploration to refining.\nProfit depends on oil and gas prices and refining margins.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  jnj: {
    fa: "جانسون اند جانسون در دارو و تجهیزات پزشکی فعالیت دارد.\nدرآمدش به فروش داروهای تخصصی و محصولات بیمارستانی وابسته است.\nسهم آن معمولاً تدافعی‌تر از سهام فناوری است.\nقیمت لحظه‌ای به دلار آمریکا نمایش داده می‌شود.",
    en: "Johnson & Johnson works in pharmaceuticals and medical devices.\nRevenue depends on specialty drugs and hospital products.\nThe stock is usually more defensive than technology shares.\nThe live price is shown in US dollars.",
  },
  ma: {
    fa: "مسترکارت شبکه پرداخت جهانی است و از پردازش تراکنش کارمزد می‌گیرد.\nرشد آن به خرید مصرف‌کننده، سفر و پرداخت دیجیتال وابسته است.\nسهم مسترکارت در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Mastercard is a global payments network and earns fees for processing transactions.\nGrowth depends on consumer spending, travel, and digital payments.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  csco: {
    fa: "سیسکو تجهیزات شبکه، امنیت و نرم‌افزار سازمانی می‌فروشد.\nفروش آن به هزینه زیرساخت شرکت‌ها و مراکز داده وابسته است.\nسهم سیسکو در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Cisco sells networking gear, security, and enterprise software.\nSales depend on company infrastructure spending and data centers.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  abbv: {
    fa: "آب‌وی شرکت داروسازی است و داروهای ایمنی‌شناسی و تخصصی تولید می‌کند.\nاز دست دادن انحصار داروهای قدیمی و فروش محصولات جدید روی سهم اثر دارد.\nسهم آب‌وی در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "AbbVie is a drugmaker focused on immunology and specialty medicines.\nPatent expiries and new product sales affect the stock.\nThe shares trade in US dollars on the US market.\nPrice and period returns are shown in dollars.",
  },
  pltr: {
    fa: "پالانتیر نرم‌افزار تحلیل داده برای دولت و شرکت‌ها می‌سازد.\nرشد آن به قراردادهای بزرگ، هوش مصنوعی و تمدید مشتریان وابسته است.\nسهم پالانتیر نوسان بالایی دارد و به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Palantir builds data-analysis software for governments and companies.\nGrowth depends on large contracts, AI products, and customer renewals.\nThe stock is volatile and trades in US dollars.\nThis page shows the live price and period returns.",
  },
  cost: {
    fa: "کاستکو فروشگاه عضویت‌محور است و کالا را با حاشیه کم و حجم بالا می‌فروشد.\nدرآمد عضویت بخش مهمی از سود شرکت است.\nسهم کاستکو معمولاً به مصرف خانوار و تمدید عضویت وابسته است.\nقیمت به دلار آمریکا نمایش داده می‌شود.",
    en: "Costco is a membership warehouse retailer that sells high volume at low margins.\nMembership fees are an important part of profit.\nThe stock usually depends on household spending and membership renewals.\nThe price is shown in US dollars.",
  },
  panw: {
    fa: "پالو آلتو نتورکس شرکت امنیت سایبری است و فایروال و خدمات ابری امنیتی می‌فروشد.\nتقاضای حفاظت شبکه و قراردادهای سازمانی روی فروش آن اثر دارد.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Palo Alto Networks is a cybersecurity company selling firewalls and cloud security.\nNetwork-protection demand and enterprise contracts affect sales.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  cvx: {
    fa: "شورون شرکت نفت و گاز یکپارچه آمریکایی است.\nسود آن به قیمت نفت، تولید و حاشیه پالایش وابسته است.\nسهم شورون در بورس آمریکا به دلار معامله می‌شود.\nقیمت لحظه‌ای و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Chevron is a US integrated oil and gas company.\nProfit depends on oil prices, production, and refining margins.\nThe stock trades in US dollars on the US market.\nLive price and period returns are shown on this page.",
  },
  pg: {
    fa: "پروکتر اند گمبل کالاهای مصرفی خانگی مثل شوینده و بهداشت تولید می‌کند.\nفروش آن معمولاً پایدار است و به برندهای روزمره وابسته است.\nسهم شرکت اغلب تدافعی در نظر گرفته می‌شود.\nقیمت به دلار آمریکا نمایش داده می‌شود.",
    en: "Procter & Gamble makes household goods such as cleaning and personal-care products.\nSales are usually steady and tied to everyday brands.\nThe stock is often treated as defensive.\nThe price is shown in US dollars.",
  },
  ko: {
    fa: "کوکاکولا نوشیدنی تولید می‌کند و برندهای متعددی در بازار جهانی دارد.\nدرآمدش به حجم فروش، قیمت‌گذاری و بازارهای خارج از آمریکا وابسته است.\nسهم کوکاکولا معمولاً نوسان کمتری از سهام رشدی دارد.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Coca-Cola makes beverages and owns many global brands.\nRevenue depends on volume, pricing, and markets outside the US.\nThe stock usually swings less than growth shares.\nThis page shows the price and period returns.",
  },
  orcl: {
    fa: "اوراکل نرم‌افزار پایگاه داده، برنامه‌های سازمانی و خدمات ابری ارائه می‌دهد.\nرشد اخیر آن بیشتر به قراردادهای ابری و هوش مصنوعی وابسته است.\nسهم اوراکل در بورس آمریکا به دلار معامله می‌شود.\nقیمت لحظه‌ای و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Oracle provides database software, enterprise apps, and cloud services.\nRecent growth depends more on cloud and AI contracts.\nThe stock trades in US dollars on the US market.\nLive price and period returns are shown on this page.",
  },
  ge: {
    fa: "جی‌ای اروسپیس موتور هواپیما و خدمات هوانوردی می‌سازد.\nدرآمدش به تحویل موتور، پرواز خطوط هوایی و قراردادهای دفاعی وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "GE Aerospace makes aircraft engines and aviation services.\nRevenue depends on engine deliveries, airline flying, and defense contracts.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  mrk: {
    fa: "مرک شرکت داروسازی است و داروهای سرطان، واکسن و محصولات تخصصی دارد.\nفروش داروهای کلیدی و رقابت پس از انقضا روی سود اثر می‌گذارد.\nسهم مرک در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Merck is a drugmaker with cancer medicines, vaccines, and specialty products.\nKey drug sales and competition after patent expiry affect profit.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown in dollars.",
  },
  hd: {
    fa: "هوم دیپو خرده‌فروش ابزار و مصالح ساختمانی برای خانه است.\nفروش آن به بازار مسکن، بازسازی و هزینه مصرف‌کننده وابسته است.\nسهم هوم دیپو در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Home Depot is a home-improvement retailer for tools and building materials.\nSales depend on housing, remodeling, and consumer spending.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  bac: {
    fa: "بانک آمریکا خدمات بانکی خرد، وام و کارت اعتباری ارائه می‌دهد.\nسود آن به نرخ بهره، کیفیت اعتبار و سپرده‌ها وابسته است.\nسهم بانک در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Bank of America offers retail banking, loans, and credit cards.\nProfit depends on interest rates, credit quality, and deposits.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  intc: {
    fa: "اینتل پردازنده و تراشه می‌سازد و در حال توسعه کسب‌وکار ریخته‌گری است.\nرقابت در مراکز داده و رایانه شخصی روی فروش آن اثر دارد.\nسهم اینتل در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Intel makes processors and chips and is building a foundry business.\nCompetition in data centers and PCs affects sales.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  unh: {
    fa: "یونایتدهلث شرکت بیمه سلامت و خدمات درمانی در آمریکاست.\nسود آن به حق بیمه، هزینه درمان و مقررات سلامت وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nقیمت لحظه‌ای و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "UnitedHealth is a US health insurer and care-services company.\nProfit depends on premiums, medical costs, and health regulation.\nThe stock trades in US dollars on the US market.\nLive price and period returns are shown on this page.",
  },
  anet: {
    fa: "آریستا نتورکس تجهیزات شبکه پرسرعت برای مراکز داده می‌سازد.\nتقاضای ابر و هوش مصنوعی روی فروش سوئیچ‌های آن اثر دارد.\nسهم آریستا در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Arista Networks makes high-speed networking gear for data centers.\nCloud and AI demand affect switch sales.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  pm: {
    fa: "فیلیپ موریس شرکت دخانیات است و روی محصولات بدون دود هم سرمایه‌گذاری کرده است.\nفروش آن به حجم مصرف، قیمت‌گذاری و مقررات وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "Philip Morris is a tobacco company that is also investing in smoke-free products.\nSales depend on volume, pricing, and regulation.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown in dollars.",
  },
  rtx: {
    fa: "آر‌تی‌اکس در هوافضا و دفاع فعالیت دارد و موتور، موشک و سامانه‌های نظامی می‌سازد.\nدرآمدش به بودجه دفاعی و بازار هوانوردی تجاری وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "RTX works in aerospace and defense, making engines, missiles, and military systems.\nRevenue depends on defense budgets and commercial aviation.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  txn: {
    fa: "تگزاس اینسترومنتس تراشه‌های آنالوگ و امبدد برای صنعت و خودرو می‌سازد.\nفروش آن چرخه‌ای است و به تقاضای کارخانه و الکترونیک وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Texas Instruments makes analog and embedded chips for industry and autos.\nSales are cyclical and depend on factory and electronics demand.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  tmo: {
    fa: "ترمو فیشر ابزار آزمایشگاهی، مواد مصرفی و خدمات علوم زیستی ارائه می‌دهد.\nدرآمدش به بودجه پژوهش، داروسازی و تشخیص وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Thermo Fisher provides lab instruments, consumables, and life-science services.\nRevenue depends on research budgets, pharma, and diagnostics.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  cat: {
    fa: "کاترپیلار ماشین‌آلات راهسازی، معدن و موتور صنعتی تولید می‌کند.\nفروش آن به ساخت‌وساز، معدن و سرمایه‌گذاری زیرساختی وابسته است.\nسهم کاترپیلار در بورس آمریکا به دلار معامله می‌شود.\nقیمت لحظه‌ای و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Caterpillar makes construction, mining, and industrial machinery.\nSales depend on building, mining, and infrastructure investment.\nThe stock trades in US dollars on the US market.\nLive price and period returns are shown on this page.",
  },
  ibm: {
    fa: "آی‌بی‌ام در نرم‌افزار سازمانی، مشاوره فناوری و رایانش ابری ترکیبی فعالیت دارد.\nرشد آن به قراردادهای سازمانی و خدمات هوش مصنوعی وابسته است.\nسهم آی‌بی‌ام در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "IBM works in enterprise software, tech consulting, and hybrid cloud.\nGrowth depends on corporate contracts and AI services.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  crwd: {
    fa: "کراوداسترایک شرکت امنیت سایبری ابری است و از نقاط پایانی و هویت محافظت می‌کند.\nفروش اشتراکی و تمدید مشتریان روی درآمد آن اثر مستقیم دارد.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود و نوسان بالایی دارد.\nقیمت و بازدهی دوره‌ای به دلار نمایش داده می‌شود.",
    en: "CrowdStrike is a cloud cybersecurity company protecting endpoints and identity.\nSubscription sales and customer renewals have a direct effect on revenue.\nThe stock trades in US dollars and can be volatile.\nPrice and period returns are shown in dollars.",
  },
  ms: {
    fa: "مورگان استنلی بانک سرمایه‌گذاری و مدیریت ثروت است.\nسود آن به بازار سرمایه، کارمزد معاملات و دارایی تحت مدیریت وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Morgan Stanley is an investment bank and wealth manager.\nProfit depends on capital markets, trading fees, and assets under management.\nThe stock trades in US dollars on the US market.\nThis page shows the live price and period returns.",
  },
  nflx: {
    fa: "نتفلیکس سرویس پخش آنلاین فیلم و سریال است و درآمد اصلی‌اش از اشتراک می‌آید.\nرشد آن به تعداد مشترک، قیمت طرح‌ها و محتوای پرمخاطب وابسته است.\nسهم نتفلیکس در بورس آمریکا به دلار معامله می‌شود.\nقیمت و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Netflix is a streaming service whose main revenue comes from subscriptions.\nGrowth depends on subscriber count, plan prices, and popular content.\nThe stock trades in US dollars on the US market.\nPrice and period returns are shown on this page.",
  },
  amgn: {
    fa: "امژن شرکت زیست‌فناوری است و داروهای تخصصی و بیولوژیک تولید می‌کند.\nفروش داروهای کلیدی و رقابت داروهای مشابه روی سهم اثر دارد.\nسهم امژن در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Amgen is a biotech company that makes specialty and biologic drugs.\nKey drug sales and biosimilar competition affect the stock.\nThe shares trade in US dollars on the US market.\nThis page shows the price and period returns.",
  },
  amat: {
    fa: "اپلاید متریالز تجهیزات ساخت تراشه برای کارخانه‌های نیمه‌هادی می‌سازد.\nفروش آن به سرمایه‌گذاری کارخانه‌های چیپ و چرخه فناوری وابسته است.\nسهم شرکت در بورس آمریکا به دلار معامله می‌شود.\nقیمت لحظه‌ای و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Applied Materials makes chipmaking equipment for semiconductor factories.\nSales depend on fab investment and the technology cycle.\nThe stock trades in US dollars on the US market.\nLive price and period returns are shown on this page.",
  },
  lrcx: {
    fa: "لم ریسرچ تجهیزات حکاکی و لایه‌نشانی برای ساخت تراشه تولید می‌کند.\nتقاضای حافظه و منطق پیشرفته روی سفارش‌های آن اثر دارد.\nسهم لم ریسرچ در بورس آمریکا به دلار معامله می‌شود.\nاین صفحه قیمت و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Lam Research makes etch and deposition tools for chip manufacturing.\nDemand for memory and advanced logic affects its orders.\nThe stock trades in US dollars on the US market.\nThis page shows the price and period returns.",
  },

  gold: {
    fa: "طلای جهانی قیمت هر اونس طلا در بازارهای بین‌المللی است.\nمعمولاً در زمان تورم، کاهش نرخ بهره یا ریسک سیاسی تقاضا برای آن بالا می‌رود.\nاین قیمت به دلار آمریکا برای هر اونس نمایش داده می‌شود.\nبازدهی یک‌ماهه تا یک‌ساله هم در همین صفحه آمده است.",
    en: "Global gold is the international price of one troy ounce of gold.\nDemand often rises with inflation, lower interest rates, or political risk.\nThe price is shown in US dollars per ounce.\nReturns from one month to one year are also on this page.",
  },
  silver: {
    fa: "نقره جهانی قیمت هر اونس نقره در بازارهای بین‌المللی است.\nنقره هم فلز گران‌بهاست و هم در صنعت الکترونیک و انرژی خورشیدی مصرف می‌شود.\nنوسان آن معمولاً بیشتر از طلاست.\nقیمت به دلار آمریکا برای هر اونس نمایش داده می‌شود.",
    en: "Global silver is the international price of one troy ounce of silver.\nSilver is both a precious metal and an industrial input for electronics and solar.\nIt is usually more volatile than gold.\nThe price is shown in US dollars per ounce.",
  },
  copper: {
    fa: "مس جهانی قیمت مس در بازارهای بین‌المللی است و شاخص تقاضای صنعتی محسوب می‌شود.\nمصرف آن در ساخت‌وساز، برق و خودرو زیاد است.\nقیمت معمولاً با رشد اقتصاد جهانی و عرضه معادن حرکت می‌کند.\nاین آیتم قیمت را به دلار آمریکا نشان می‌دهد.",
    en: "Global copper is the international copper price and a gauge of industrial demand.\nIt is widely used in construction, power, and vehicles.\nThe price usually follows global growth and mine supply.\nThis item shows the price in US dollars.",
  },
  brent: {
    fa: "نفت برنت شاخص قیمت نفت دریای شمال است و معیار رایج نفت جهانی محسوب می‌شود.\nقیمت آن به عرضه اوپک، تقاضا و ریسک‌های ژئوپلیتیک وابسته است.\nاین آیتم قیمت هر بشکه را به دلار آمریکا نشان می‌دهد.\nبازدهی دوره‌ای هم در همین صفحه آمده است.",
    en: "Brent is the North Sea oil benchmark and a common global oil price.\nIt depends on OPEC supply, demand, and geopolitical risk.\nThis item shows the price per barrel in US dollars.\nPeriod returns are also on this page.",
  },
  wti: {
    fa: "نفت WTI شاخص قیمت نفت آمریکا در تحویل کوشینگ است.\nمعمولاً نزدیک برنت حرکت می‌کند، اما اختلاف حمل و موجودی انبار آن را جدا می‌کند.\nقیمت هر بشکه به دلار آمریکا نمایش داده می‌شود.\nبازدهی یک‌ماهه تا یک‌ساله در همین صفحه دیده می‌شود.",
    en: "WTI is the US oil benchmark for delivery at Cushing.\nIt usually moves near Brent, but shipping and inventories can separate the two.\nThe price per barrel is shown in US dollars.\nReturns from one month to one year are on this page.",
  },
  bond30: {
    fa: "اوراق ۳۰ ساله نرخ بازده اوراق خزانه‌داری آمریکا با سررسید سی سال است.\nاین عدد درصد است و قیمت خود ورقه را نشان نمی‌دهد.\nنرخ بالاتر معمولاً یعنی هزینه وام بلندمدت بیشتر و فشار روی دارایی‌های ریسکی.\nبازدهی دوره‌ای تغییر همین نرخ را نشان می‌دهد.",
    en: "The 30-year Treasury is the yield on US government debt maturing in 30 years.\nThe figure is a percent, not the bond’s cash price.\nA higher yield usually means higher long-term borrowing costs and pressure on risk assets.\nPeriod returns show how this yield has changed.",
  },
  bond10: {
    fa: "اوراق ۱۰ ساله نرخ بازده اوراق خزانه‌داری آمریکا با سررسید ده سال است.\nاین نرخ مرجع وام مسکن و ارزش‌گذاری سهام در بازار جهانی است.\nعدد نمایش‌داده‌شده درصد است، نه قیمت ورقه.\nتغییرات آن روی طلا، دلار و سهام اثر می‌گذارد.",
    en: "The 10-year Treasury is the yield on US government debt maturing in 10 years.\nIt is a global reference for mortgages and stock valuation.\nThe displayed figure is a percent, not the bond’s cash price.\nChanges in this yield affect gold, the dollar, and equities.",
  },
  bond2: {
    fa: "اوراق ۲ ساله نرخ بازده اوراق خزانه‌داری آمریکا با سررسید دو سال است.\nاین نرخ به انتظار بازار از سیاست پولی فدرال رزرو حساس است.\nعدد نمایش‌داده‌شده درصد است و قیمت خود ورقه نیست.\nحرکت آن معمولاً زودتر از اوراق بلندمدت به اخبار نرخ بهره واکنش نشان می‌دهد.",
    en: "The 2-year Treasury is the yield on US government debt maturing in two years.\nIt is sensitive to expectations for Federal Reserve policy.\nThe displayed figure is a percent, not the bond’s cash price.\nIt usually reacts faster than long bonds to interest-rate news.",
  },

  wallgold: {
    fa: "وال‌گلد پلتفرم خرید و فروش آنلاین طلا در ایران است.\nقیمت هر گرم طلای آب‌شده را به تومان نشان می‌دهد و معمولاً نزدیک نرخ بازار طلا حرکت می‌کند.\nکارمزد و اختلاف خرید و فروش پلتفرم روی قیمت نهایی اثر دارد.\nدر این صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را می‌بینید.",
    en: "WallGold is an Iranian platform for buying and selling gold online.\nIt shows the toman price of melted gold per gram and usually tracks the local gold market.\nPlatform fees and the buy-sell spread affect the final price.\nThis page shows the live price and period returns.",
  },
  daric: {
    fa: "داریک پلتفرم طلای آنلاین است و قیمت طلا را به تومان نمایش می‌دهد.\nکاربر می‌تواند طلا را به‌صورت دیجیتال بخرد و معمولاً امکان تحویل فیزیکی هم مطرح است.\nقیمت آن با نرخ طلای داخلی و سیاست کارمزد پلتفرم تغییر می‌کند.\nبازدهی یک‌ماهه تا یک‌ساله در همین صفحه آمده است.",
    en: "Daric is an online gold platform that quotes gold in toman.\nUsers can buy gold digitally, and physical delivery may also be available.\nThe price follows the local gold rate and the platform’s fee policy.\nReturns from one month to one year are on this page.",
  },
  melligold: {
    fa: "ملی‌گلد پلتفرم خرید آنلاین طلاست و قیمت را به تومان نشان می‌دهد.\nهدف آن دسترسی خرد به طلا بدون مراجعه حضوری به بازار است.\nقیمت معمولاً با طلای ۱۸ عیار و شرایط پلتفرم حرکت می‌کند.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "MelliGold is an online gold platform that quotes prices in toman.\nIt is meant to give small buyers access to gold without visiting the bazaar.\nThe price usually follows 18k gold and platform conditions.\nThis page shows the live price and period returns.",
  },
  milli: {
    fa: "میلی پلتفرم طلای آنلاین است و قیمت هر گرم را به تومان نمایش می‌دهد.\nخرید خرد طلا از طریق اپلیکیشن انجام می‌شود و قیمت با بازار داخلی طلا هم‌جهت است.\nاختلاف خرید و فروش و کارمزد روی بازده واقعی اثر دارد.\nبازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Milli is an online gold platform that quotes the gram price in toman.\nSmall gold purchases happen in the app, and the price follows the local gold market.\nThe buy-sell spread and fees affect the real return.\nPeriod returns are shown on this page.",
  },
  digikala: {
    fa: "این آیتم قیمت طلای ارائه‌شده در دیجی‌کالا را به تومان نشان می‌دهد.\nمعمولاً مربوط به طلای آب‌شده یا محصول طلای قابل خرید آنلاین است.\nقیمت می‌تواند با کارمزد فروشگاه و موجودی کالا از نرخ بازار فاصله بگیرد.\nبازدهی یک‌ماهه تا یک‌ساله در همین صفحه دیده می‌شود.",
    en: "This item shows Digikala’s gold price in toman.\nIt usually refers to melted gold or a gold product sold online.\nStore fees and inventory can move it away from the bazaar rate.\nReturns from one month to one year are on this page.",
  },
  zarpin: {
    fa: "زرپین پلتفرم طلای آنلاین است و قیمت طلا را به تومان نمایش می‌دهد.\nکاربر می‌تواند طلا را دیجیتال معامله کند و قیمت با بازار داخلی حرکت می‌کند.\nکارمزد و اسپرد پلتفرم روی قیمت خرید و فروش اثر دارد.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Zarpin is an online gold platform that quotes gold in toman.\nUsers can trade gold digitally, and the price follows the local market.\nPlatform fees and spreads affect buy and sell prices.\nThis page shows the live price and period returns.",
  },
  talasea: {
    fa: "طلاسی پلتفرم خرید و فروش آنلاین طلاست و قیمت را به تومان نشان می‌دهد.\nتمرکز آن روی دسترسی سریع به طلای آب‌شده برای کاربر خرد است.\nقیمت معمولاً نزدیک نرخ طلای داخلی است، با اختلاف کارمزد پلتفرم.\nبازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Talasea is an online gold platform that quotes prices in toman.\nIt focuses on fast access to melted gold for small buyers.\nThe price is usually close to the local gold rate, plus the platform spread.\nPeriod returns are shown on this page.",
  },
  tabdeal: {
    fa: "تبدیل صرافی ارز دیجیتال ایرانی است و این آیتم قیمت طلای ارائه‌شده در آن را نشان می‌دهد.\nقیمت به تومان است و معمولاً با بازار طلای داخلی حرکت می‌کند.\nشرایط معامله و کارمزد صرافی روی قیمت نهایی اثر دارد.\nاین صفحه قیمت لحظه‌ای و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "Tabdeal is an Iranian crypto exchange, and this item shows its gold quote.\nThe price is in toman and usually follows the local gold market.\nTrading conditions and exchange fees affect the final price.\nThis page shows the live price and period returns.",
  },

  usdt: {
    fa: "تتر در بازار ایران قیمت تتر به تومان است، نه قیمت جهانی یک‌دلاری.\nاین نرخ با دلار آزاد، عرضه صرافی‌ها و تقاضای خروج سرمایه حرکت می‌کند.\nبرای خیلی از کاربران معیار دلار در دسترس داخل کشور است.\nدر این صفحه قیمت لحظه‌ای و بازدهی یک‌ماهه تا یک‌ساله را می‌بینید.",
    en: "Tether in Iran is the toman price of USDT, not the global one-dollar quote.\nThis rate follows the free-market dollar, exchange supply, and demand for hard currency.\nMany users treat it as the accessible dollar price inside the country.\nThis page shows the live price and returns from one month to one year.",
  },
  quarter: {
    fa: "ربع سکه کوچک‌ترین سکه رایج بانکی در بازار ایران است.\nقیمت آن به نرخ طلا، ضرب سکه و حباب عرضه و تقاضا وابسته است.\nمعمولاً حباب ربع سکه از سکه تمام بیشتر است.\nقیمت به تومان نمایش داده می‌شود و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "The quarter coin is the smallest common bank coin in Iran’s market.\nIts price depends on gold, mint supply, and the local premium.\nThe quarter coin often carries a larger premium than the full coin.\nThe price is in toman, and period returns are on this page.",
  },
  half: {
    fa: "نیم سکه سکه بانکی با وزن کمتر از سکه تمام است.\nقیمت آن از ارزش طلای داخل سکه و حباب بازار ساخته می‌شود.\nنقدشوندگی آن معمولاً خوب است، اما حباب می‌تواند تغییر کند.\nاین آیتم قیمت را به تومان و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "The half coin is a bank coin lighter than the full coin.\nIts price comes from the gold content plus the market premium.\nLiquidity is usually good, but the premium can change.\nThis item shows the toman price and period returns.",
  },
  emami: {
    fa: "سکه امامی رایج‌ترین سکه تمام بهار آزادی طرح جدید در بازار ایران است.\nقیمت آن به طلای جهانی، دلار و حباب سکه وابسته است.\nبرای حفظ ارزش در برابر تورم زیاد معامله می‌شود.\nقیمت به تومان است و بازدهی یک‌ماهه تا یک‌ساله در همین صفحه آمده است.",
    en: "The Emami coin is the most common full Bahar Azadi coin of the newer design in Iran.\nIts price depends on global gold, the dollar, and the coin premium.\nIt is widely traded as a store of value against inflation.\nThe price is in toman, and returns from one month to one year are on this page.",
  },
  bahar: {
    fa: "سکه بهار آزادی سکه تمام طرح قدیم است و کنار سکه امامی معامله می‌شود.\nارزش ذاتی آن از طلای داخل سکه می‌آید و حباب بازار جداگانه تغییر می‌کند.\nمعمولاً قیمت آن کمی با سکه امامی فرق دارد.\nاین آیتم قیمت تومانی و بازدهی دوره‌ای را نشان می‌دهد.",
    en: "The Bahar Azadi coin is the older full-coin design and trades alongside the Emami coin.\nIts intrinsic value comes from gold content, while the premium moves separately.\nIts price is usually a bit different from the Emami coin.\nThis item shows the toman price and period returns.",
  },
  mesghal: {
    fa: "مثقال طلا واحد سنتی وزن در بازار طلای ایران است و حدود ۴٫۶۰۸ گرم است.\nقیمت مثقال معمولاً مبنای معامله طلای آب‌شده و ساخته است.\nاین نرخ با طلای جهانی و دلار آزاد حرکت می‌کند.\nقیمت به تومان نمایش داده می‌شود و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "A gold mesghal is a traditional Iranian weight of about 4.608 grams.\nThe mesghal price is a common base for melted and crafted gold trades.\nThis rate follows global gold and the free-market dollar.\nThe price is in toman, and period returns are on this page.",
  },
  gold18: {
    fa: "طلای ۱۸ عیار رایج‌ترین عیار طلای ساخته و آب‌شده در بازار ایران است.\nقیمت هر گرم به نرخ جهانی طلا، دلار و اجرت یا حباب بازار وابسته است.\nخیلی از پلتفرم‌های طلای آنلاین همین عیار را مبنا قرار می‌دهند.\nاین صفحه قیمت تومانی و بازدهی یک‌ماهه تا یک‌ساله را نشان می‌دهد.",
    en: "18k gold is the most common crafted and melted gold purity in Iran.\nThe gram price depends on global gold, the dollar, and local making charges or premium.\nMany online gold platforms use this purity as their base.\nThis page shows the toman price and returns from one month to one year.",
  },
  gold24: {
    fa: "طلای ۲۴ عیار طلای تقریباً خالص است و عیار بالاتری از طلای ۱۸ دارد.\nقیمت هر گرم آن معمولاً از طلای ۱۸ عیار بیشتر است.\nدر بازار ایران کمتر از ۱۸ عیار برای زیور روزمره استفاده می‌شود، اما نرخ آن معیار خلوص است.\nقیمت به تومان است و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "24k gold is nearly pure gold and has a higher purity than 18k.\nIts gram price is usually higher than 18k gold.\nIt is less common for everyday jewelry in Iran, but the rate is a purity benchmark.\nThe price is in toman, and period returns are on this page.",
  },

  lv_ahrm: {
    fa: "صندوق اهرم یکی از صندوق‌های اهرمی بورس ایران است و واحدهای ممتاز آن بازدهی بزرگ‌نمایی‌شده دارند.\nاگر بازار سهام رشد کند، حرکت این صندوق معمولاً شدیدتر از شاخص است.\nدر ریزش بازار هم زیان می‌تواند بزرگ‌تر باشد و ریسک نقدشوندگی وجود دارد.\nقیمت به تومان است و برای معامله کوتاه‌مدت پرریسک طراحی شده است.",
    en: "Ahram is an Iranian leveraged equity fund whose premium units magnify returns.\nWhen the stock market rises, this fund usually moves more than the index.\nLosses can also be larger in a selloff, and liquidity risk exists.\nThe price is in toman, and the product is built for high-risk short-term trading.",
  },
  lv_moj: {
    fa: "صندوق موج صندوق اهرمی فیروزه است و برای بزرگ‌نمایی حرکت بازار سهام طراحی شده است.\nواحدهای اهرمی آن در روند صعودی می‌توانند بازدهی بیشتری از صندوق سهامی عادی بسازند.\nدر روند نزولی زیان هم سریع‌تر جمع می‌شود.\nقیمت به تومان نمایش داده می‌شود و مناسب سرمایه‌گذاری کم‌ریسک نیست.",
    en: "Mowj is Firouzeh’s leveraged fund, built to magnify stock-market moves.\nIts leveraged units can outperform a plain equity fund in an uptrend.\nLosses can also pile up faster in a downtrend.\nThe price is in toman, and it is not a low-risk investment.",
  },
  lv_tavan: {
    fa: "صندوق توان صندوق اهرمی مفید است و بازدهی واحدهای ممتاز آن به حرکت بازار سهام وابسته است.\nاهرم باعث می‌شود سود و زیان هر دو بزرگ‌تر از صندوق سهامی معمولی باشد.\nارزش واحدها با عرضه و تقاضا در بورس تغییر می‌کند.\nقیمت به تومان است و افق نگهداری معمولاً کوتاه‌مدت در نظر گرفته می‌شود.",
    en: "Tavan is Mofid’s leveraged fund, and premium-unit returns depend on stock-market moves.\nLeverage makes both gains and losses larger than in a regular equity fund.\nUnit prices change with supply and demand on the exchange.\nThe price is in toman, and the holding period is usually treated as short-term.",
  },
  lv_shtab: {
    fa: "صندوق شتاب صندوق اهرمی آگاه است و حرکت بازار سهام را با شدت بیشتر دنبال می‌کند.\nدر روزهای مثبت می‌تواند رشد تندتری نشان دهد و در روزهای منفی افت بیشتری داشته باشد.\nسازوکار واحدهای ممتاز و عادی ریسک را بین سرمایه‌گذاران تقسیم می‌کند.\nقیمت به تومان نمایش داده می‌شود.",
    en: "Shetab is Agah’s leveraged fund and follows stock-market moves with more intensity.\nIt can rise faster on up days and fall more on down days.\nThe premium and ordinary unit structure splits risk across investors.\nThe price is shown in toman.",
  },
  lv_narenj: {
    fa: "صندوق نارنج اهرم یک صندوق اهرمی بورسی است و برای معامله روی روند سهام ساخته شده است.\nبازدهی آن معمولاً از صندوق سهامی بدون اهرم نوسان بیشتری دارد.\nریزش بازار می‌تواند زیان را سریع بزرگ کند.\nقیمت به تومان است و نیاز به تحمل ریسک بالا دارد.",
    en: "Narenj Ahram is a listed leveraged fund built for trading stock-market trends.\nIts returns usually swing more than an unlevered equity fund.\nA market drop can enlarge losses quickly.\nThe price is in toman and requires high risk tolerance.",
  },
  lv_jhsh: {
    fa: "صندوق جهش صندوق اهرمی فارابی است و واحدهای آن در بورس معامله می‌شوند.\nهدف سازوکار اهرمی، بزرگ‌نمایی بازدهی سبد سهام پایه است.\nنقدشوندگی و فاصله قیمت واحد با ارزش خالص دارایی باید در نظر گرفته شود.\nقیمت به تومان نمایش داده می‌شود.",
    en: "Jahesh is Farabi’s leveraged fund, and its units trade on the exchange.\nThe leverage mechanism is meant to magnify the base equity portfolio’s return.\nLiquidity and the gap between unit price and net asset value both matter.\nThe price is shown in toman.",
  },
  lv_bidar: {
    fa: "صندوق بیدار صندوق اهرمی سهامی است و برای دنبال کردن پرشتاب بازار سهام طراحی شده است.\nدر روند صعودی می‌تواند بازدهی بزرگ‌تری بسازد و در روند نزولی زیان بیشتری بدهد.\nاین ابزار معمولاً برای نگهداری بلندمدت محافظه‌کارانه مناسب نیست.\nقیمت به تومان است و بازدهی دوره‌ای در همین صفحه آمده است.",
    en: "Bidar is a leveraged equity fund designed to follow the stock market at a faster pace.\nIt can produce larger gains in an uptrend and larger losses in a downtrend.\nIt is usually not suited to conservative long-term holding.\nThe price is in toman, and period returns are on this page.",
  },
  lv_pishran: {
    fa: "صندوق پیشران صندوق اهرمی پارسیان است و حرکت سبد سهام را تقویت می‌کند.\nواحدهای اهرمی در بازار مثبت و منفی هر دو واکنش شدیدتری نشان می‌دهند.\nقیمت واحد با معاملات بورس و ارزش دارایی‌های صندوق تغییر می‌کند.\nقیمت به تومان نمایش داده می‌شود.",
    en: "Pishran is Parsian’s leveraged fund and amplifies the equity portfolio’s moves.\nLeveraged units react more sharply in both rising and falling markets.\nThe unit price changes with exchange trading and the fund’s asset value.\nThe price is shown in toman.",
  },
  lv_doox: {
    fa: "صندوق دوایکس صندوق اهرمی کیان است و نام آن به هدف بازدهی حدود دو برابری اشاره دارد.\nاهرم دو برابر به معنی تضمین سود دو برابر نیست و مسیر قیمت می‌تواند نتیجه را عوض کند.\nریسک زیان و نوسان آن بالاست.\nقیمت به تومان است و برای معامله کوتاه‌مدت پرریسک استفاده می‌شود.",
    en: "2X is Kian’s leveraged fund, and the name refers to a roughly double-return target.\nTwo-times leverage does not guarantee double profit, because the price path can change the result.\nLoss and volatility risk are high.\nThe price is in toman, and it is used for high-risk short-term trading.",
  },
};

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

function goldFundDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یک صندوق سرمایه‌گذاری طلا در بورس ایران است.\nدارایی اصلی آن معمولاً گواهی سپرده طلا، سکه یا اوراق مبتنی بر طلاست.\nقیمت واحدها با نرخ طلای داخلی و انتظارات تورمی تغییر می‌کند.\nخرید و فروش از طریق کارگزاری و در ساعات معاملات بورس انجام می‌شود.`;
  }
  return `${name} is a gold investment fund listed on Iran’s stock exchange.\nIts main assets are usually gold deposit certificates, coins, or gold-backed securities.\nUnit prices follow the local gold rate and inflation expectations.\nUnits are bought and sold through a broker during market hours.`;
}

function iranStockDescription(item: MarketSeedItem, locale: Locale) {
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

function fallbackDescription(item: MarketSeedItem, locale: Locale) {
  const name = marketLabel(item, locale);
  if (locale === "fa") {
    return `${name} یکی از آیتم‌های قابل پیگیری در بخش بازار است.\nقیمت آن به‌صورت زنده به‌روزرسانی می‌شود و واحد نمایش با نوع دارایی هماهنگ است.\nبازدهی یک‌ماهه تا یک‌ساله کمک می‌کند روند اخیر را ببینید.\nاین توضیح برای آشنایی کلی است و توصیه خرید یا فروش نیست.`;
  }
  return `${name} is one of the assets you can follow in Markets.\nIts price updates live, and the display unit matches the asset type.\nReturns from one month to one year help show the recent trend.\nThis note is general background, not a buy or sell recommendation.`;
}

export function marketDescription(id: string, locale: Locale) {
  const unique = UNIQUE_DESCRIPTIONS[id];
  if (unique) return unique[locale];
  const item = MARKET_CATALOG_MAP[id];
  if (!item) return "";
  if (item.category === "goldFunds") return goldFundDescription(item, locale);
  if (item.category === "iranStocks") return iranStockDescription(item, locale);
  return fallbackDescription(item, locale);
}
