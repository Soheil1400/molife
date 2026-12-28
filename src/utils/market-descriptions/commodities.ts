import type { LocalizedText } from "./types";

export const commoditiesDescriptions: Record<string, LocalizedText> = {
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
};
