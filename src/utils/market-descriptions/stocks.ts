import type { LocalizedText } from "./types";

export const stocksDescriptions: Record<string, LocalizedText> = {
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
};
