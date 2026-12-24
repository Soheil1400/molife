export type PlatformSource = { href: string; fa: string; en: string };

type OnlineGoldPlatform = {
  fa: string[];
  en: string[];
  sources: PlatformSource[];
};

const platforms: Record<string, OnlineGoldPlatform> = {
  wallgold: {
    fa: [
      "وال‌گلد سرویس خرید و فروش آنلاین طلای آب‌شدهٔ ۱۸ عیار با امکان تحویل فیزیکی است.",
      "تسویهٔ بانکی: تابلوی وال‌گلد در ۳ دی ۱۴۰۵ سقف روزانهٔ برداشت و سقف روزانهٔ واریز را هرکدام ۴۰۰ میلیون تومان نشان می‌داد. زمان واریز به حساب را هنگام درخواست بررسی کنید.",
      "حداکثر خرید و فروش عادی: برای هرکدام سقف عددی جاری در منابع عمومی بررسی‌شده تأیید نشد.",
      "مزایا: خرید قسطی طلا، اعتبار خرید تارا و طرح‌های وام با وثیقهٔ طلا. طبق صفحهٔ وام فوری، سقف این طرح تا ۷۰٪ ارزش وثیقه است.",
    ],
    en: [
      "WallGold offers online trading in 18-karat melted gold with physical delivery.",
      "Bank settlement: WallGold's dashboard listed separate daily withdrawal and deposit ceilings of 400 million toman each on December 24, 2026. Check the transfer timing when submitting a withdrawal.",
      "Trade limits: A current public ceiling for regular purchases or sales could not be verified.",
      "Features: Gold installments, Tara shopping credit and gold-backed lending. The instant loan page states a ceiling of 70% of the collateral value.",
    ],
    sources: [
      { href: "https://wallgold.ir/buy/", fa: "خرید و خدمات وال‌گلد", en: "WallGold services" },
      { href: "https://wallgold.ir/landing/heartbeat/", fa: "وضعیت و سقف برداشت وال‌گلد", en: "WallGold live withdrawal limits" },
      { href: "https://wallgold.ir/buy/instant-gold-loan/", fa: "شرایط وام فوری", en: "Instant loan terms" },
    ],
  },
  daric: {
    fa: [
      "داریک بازار آنلاین معاملهٔ طلای ۱۸ عیار است.",
      "تسویهٔ بانکی: زمان قطعی و سقف روزانه در منابع عمومی قابل دسترس تأیید نشد. شرایط حساب را در بازار داریک بررسی کنید.",
      "حداکثر خرید و فروش: سقف عددی جاری هر طرف معامله تأیید نشد.",
      "امکانات: بازار سفارش‌گذاری برای معاملهٔ طلا. شرایط طرح‌های اعتبار یا وام را از بخش خدمات داریک بررسی کنید.",
    ],
    en: [
      "Daric operates an online marketplace for 18-karat gold.",
      "Bank settlement: Timing and daily withdrawal caps could not be verified from accessible public sources. Check your account terms.",
      "Trade limits: Current numerical purchase and sale ceilings could not be verified.",
      "Features: An order-based gold market. Check Daric's services for credit or loan eligibility and terms.",
    ],
    sources: [
      { href: "https://market.daric.gold/", fa: "بازار داریک", en: "Daric marketplace" },
    ],
  },
  melligold: {
    fa: [
      "ملی‌گلد سرویس خرید و فروش آنلاین طلای ۱۸ عیار به تومان است.",
      "تسویهٔ بانکی: مبلغ روزانه و مهلت واریز در منابع عمومی قابل دسترس تأیید نشد. در کیف پول ملی‌گلد شرایط برداشت حساب خود را بررسی کنید.",
      "حداکثر خرید و فروش: سقف عددی جاری هر طرف معامله تأیید نشد.",
      "امکانات: خرید و فروش دیجیتال و مشاهدهٔ نرخ خرید و فروش طلا. شرایط اعتبار خرید یا وام در منابع بررسی‌شده تأیید نشد.",
    ],
    en: [
      "MelliGold lets users buy and sell 18-karat gold in toman online.",
      "Bank settlement: A daily withdrawal ceiling and transfer timetable could not be verified publicly. Check the withdrawal terms in your wallet.",
      "Trade limits: Current numerical purchase and sale ceilings could not be verified.",
      "Features: Digital trading and buy/sell gold quotes. Shopping credit or loan terms could not be verified.",
    ],
    sources: [
      { href: "https://melligold.com/", fa: "سایت ملی‌گلد", en: "MelliGold website" },
    ],
  },
  milli: {
    fa: [
      "میلی برای معاملهٔ طلای ۱۸ عیار است. هر «میلی» معادل یک میلی‌گرم طلاست.",
      "حداکثر روزانهٔ حساب حقیقی طبق جدول رسمی: خرید ۶۰ گرم و فروش ۴۰ گرم.",
      "تسویهٔ بانکی: سقف اعلامی برداشت آنی و روزانه برای حساب حقیقی ۵۰ میلیون تومان است. طبق شرایط، پس از استعلام حساب بانکی، انتقال می‌تواند تا ۳ روز کاری طول بکشد.",
      "مزایا: تحویل فیزیکی از ۵ گرم، وام خرید کالا با پشتوانهٔ طلا تا ۱۵۰ میلیون تومان و خرید قسطی طلا تا ۲۰۰ میلیون تومان طبق معرفی میلی.",
    ],
    en: [
      "Milli trades 18-karat gold. One Milli equals one milligram of gold.",
      "Daily limits for personal accounts: Up to 60 grams bought and 40 grams sold, according to the official table.",
      "Bank settlement: The listed instant and daily withdrawal ceiling is 50 million toman for personal accounts. Transfers can take up to three business days after account verification.",
      "Features advertised by Milli: Physical delivery from 5 grams, gold-backed shopping loans up to 150 million toman and gold installments up to 200 million toman.",
    ],
    sources: [
      { href: "https://milli.gold/main/transaction-limits/", fa: "جدول سقف معاملات میلی", en: "Milli transaction limits" },
      { href: "https://milli.gold/main/terms/", fa: "شرایط برداشت", en: "Withdrawal terms" },
      { href: "https://milli.gold/", fa: "خدمات و اعتبار میلی", en: "Milli services and credit" },
    ],
  },
  digikala: {
    fa: [
      "این سرویس دیجی‌کالا برای خرید و فروش موجودی طلای دیجیتال است. حداقل خرید اعلام‌شده یک میلی‌گرم است.",
      "حداکثر خرید و فروش: سقف هر دو روزانه است و مقدار فعال در زمان ثبت سفارش نمایش داده می‌شود.",
      "تسویهٔ بانکی: زمان واریز و برداشت به روش تسویهٔ انتخابی و شرایط فعال سرویس بستگی دارد.",
      "مزایا: معاملهٔ شبانه‌روزی در محدودهٔ فعال و امکان دریافت تسهیلات با وثیقهٔ موجودی طلای دیجیتال تا یک میلیارد تومان طبق راهنمای رسمی.",
    ],
    en: [
      "Digikala's digital gold service lets users buy and sell their gold balance. The published minimum purchase is one milligram.",
      "Trade limits: Daily ceilings apply to both buys and sells. The active limits are displayed when placing an order.",
      "Bank settlement: Timing depends on the selected payout method and current service terms.",
      "Features: Around-the-clock trading within current limits and gold-backed financing of up to one billion toman according to the official guide.",
    ],
    sources: [
      { href: "https://www.digikala.com/gold/", fa: "راهنمای طلای دیجیتال دیجی‌کالا", en: "Digikala digital gold FAQ" },
    ],
  },
  zarpin: {
    fa: [
      "زرپین امکان خرید و فروش آنلاین طلای آب‌شده و تحویل فیزیکی از نمایندگی را ارائه می‌کند.",
      "تسویهٔ بانکی: طبق مقررات، پس از بررسی حساب بانکی، واریز وجه از طریق پایا یا ساتنا حداکثر تا ۳ روز کاری انجام می‌شود.",
      "حداکثر خرید و فروش: زرپین امکان اعمال سقف‌های متغیر را در مقررات ذکر کرده و عدد ثابت عمومی برای خرید و فروش اعلام نکرده است.",
      "مزایا: تحویل فیزیکی و ثبت درخواست واریز به حساب بانکی پس از فروش. طرح وام یا اعتبار خرید در منابع بررسی‌شده تأیید نشد.",
    ],
    en: [
      "Zarpin offers online melted-gold trading and physical delivery through branches.",
      "Bank settlement: Its rules state up to three business days via Paya or Satna after verifying the bank account.",
      "Trade limits: Rules allow variable caps. They do not give a single public maximum for buys or sells.",
      "Features: Physical delivery and bank withdrawal requests after selling. No shopping-credit or loan offer was verified in the reviewed sources.",
    ],
    sources: [
      { href: "https://zarpin.com/rules/", fa: "مقررات و تسویهٔ زرپین", en: "Zarpin rules and settlement" },
      { href: "https://zarpin.com/", fa: "خدمات زرپین", en: "Zarpin services" },
    ],
  },
  talasea: {
    fa: [
      "طلاسی سرویس خرید و فروش آنلاین طلای آب‌شده است و نرخ طلای داخلی را در بازار خود منتشر می‌کند.",
      "تسویهٔ بانکی: سقف روزانهٔ برداشت و زمان واریز تأیید نشد. دادهٔ بازار طلاسی سقف واریز به کیف پول را ۴۰۰ میلیون تومان نشان می‌دهد.",
      "حداکثر خرید و فروش: دادهٔ بازار سقف عمومی هر سفارش را یک میلیارد تومان اعلام می‌کند. سقف‌های مجزای خرید و فروش و سقف روزانه در این داده مشخص نیست.",
      "امکانات: معامله و مشاهدهٔ نرخ طلای آب‌شده. دادهٔ سرویس گزینه‌های اعتبار و خرید اقساطی را نشان می‌دهد. شرایط دریافت را در حساب طلاسی بررسی کنید.",
    ],
    en: [
      "Talasea is an online melted-gold service that publishes a local gold quote.",
      "Bank settlement: The withdrawal timetable and daily allowance could not be verified. The market feed lists a wallet deposit ceiling of 400 million toman.",
      "Trade limits: The market feed reports a general per-order limit of one billion toman. It does not publish separate buy and sell ceilings or a daily trade cap.",
      "Features: Online trading and melted-gold quotes. The service data lists credit and installment options. Check your account for eligibility and terms.",
    ],
    sources: [
      { href: "https://talasea.ir/", fa: "سایت طلاسی", en: "Talasea website" },
      { href: "https://api.talasea.ir/api/market/getGoldPrice", fa: "دادهٔ رسمی سقف سفارش", en: "Official market limits feed" },
    ],
  },
  tabdeal: {
    fa: [
      "تبدیل طلای دیجیتال را از طریق صرافی خود معامله می‌کند. صفحهٔ سرویس شروع خرید با ۲۵۰ هزار تومان را ذکر می‌کند.",
      "تسویه: وجه فروش به حساب کاربری می‌رود. طبق مقررات، برداشت ریالی در سیکل پایا و تا یک روز کاری به بانک ارسال می‌شود.",
      "حداکثر خرید و فروش: سقف عددی ویژهٔ طلای دیجیتال در منابع عمومی بررسی‌شده تأیید نشد.",
      "مزایا: معاملهٔ شبانه‌روزی، خرید پله‌ای و مشاهدهٔ قیمت لحظه‌ای. طرح وام با وثیقهٔ همین محصول در منابع بررسی‌شده تأیید نشد.",
    ],
    en: [
      "Tabdeal offers digital gold through its exchange. Its product page lists a starting purchase of 250,000 toman.",
      "Settlement: Sale proceeds go to your account balance. Terms state that fiat withdrawal instructions are sent via Paya within one business day.",
      "Trade limits: A digital-gold-specific purchase or sale maximum could not be verified publicly.",
      "Features: 24-hour trading, incremental purchases and live prices. A loan secured by this product could not be verified.",
    ],
    sources: [
      { href: "https://tabdeal.org/digital-gold", fa: "راهنمای طلای دیجیتال تبدیل", en: "Tabdeal digital gold guide" },
      { href: "https://tabdeal.org/termsconditions", fa: "شرایط برداشت تبدیل", en: "Tabdeal withdrawal terms" },
    ],
  },
};

export function onlineGoldPlatform(id: string) {
  return Object.hasOwn(platforms, id) ? platforms[id] : undefined;
}
