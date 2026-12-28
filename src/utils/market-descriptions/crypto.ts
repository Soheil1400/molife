import type { LocalizedText } from "./types";

export const cryptoDescriptions: Record<string, LocalizedText> = {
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
};
