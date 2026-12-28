import Image from "next/image";
import Link from "next/link";
import {
  BellRing,
  CalendarClock,
  Check,
  Coins,
  CreditCard,
  Globe,
  HandCoins,
  Landmark,
  Moon,
  Plus,
  ShieldCheck,
  Tags,
} from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { HIGHLIGHTS, LANDING_FAQS } from "@/data/landing-content";
import {
  DemoLoginButton,
  LandingHeader,
  PwaInstallButton,
} from "@/component/landing/landing-actions";
import {
  FeatureAccountsMockup,
  FeatureCommitmentsMockup,
  FeatureMarketsMockup,
  FeatureStatsMockup,
  HeroPhoneMockup,
  MarketsGoldIranSection,
} from "@/component/landing/landing-mockups";

const TOOLS = [
  {
    icon: Landmark,
    title: "کاتالوگ ۲۹ بانک ایرانی",
    desc: "مقایسه و ثبت طرح‌های قرض‌الحسنه و مرابحه از بلوبانک، ملی، ملت، سامان، پاسارگاد و ۲۴ بانک دیگر.",
    visual: (
      <div className="mt-5 flex items-center justify-center gap-2">
        {[
          { src: "/brands/banks/blubank.png", alt: "بلوبانک" },
          { src: "/brands/banks/mellat.png", alt: "بانک ملت" },
          { src: "/brands/banks/melli.png", alt: "بانک ملی" },
          { src: "/brands/banks/saman.png", alt: "بانک سامان" },
          { src: "/brands/banks/pasargad.png", alt: "پاسارگاد" },
        ].map((bank) => (
          <Image
            key={bank.alt}
            src={bank.src}
            alt={bank.alt}
            width={34}
            height={34}
            className="rounded-xl border border-line bg-white p-1"
          />
        ))}
      </div>
    ),
  },
  {
    icon: CreditCard,
    title: "خریدهای اقساطی (BNPL)",
    desc: "پشتیبانی از اسنپ‌پی، ترب‌پی، دیجی‌پی و تارا با محاسبه خودکار سررسیدهای تک تا چهارقسطه.",
    visual: (
      <div className="mt-5 flex items-center justify-center gap-2.5">
        <Image
          src="/brands/snapp-pay.svg"
          alt="اسنپ‌پی"
          width={32}
          height={32}
          unoptimized
        />
        <Image
          src="/brands/tara.svg"
          alt="تارا"
          width={32}
          height={32}
          unoptimized
        />
        <Image
          src="/brands/digipay.svg"
          alt="دیجی‌پی"
          width={32}
          height={32}
          unoptimized
        />
        <Image
          src="/brands/torob-pay.png"
          alt="ترب‌پی"
          width={32}
          height={32}
          className="rounded-lg"
        />
      </div>
    ),
  },
  {
    icon: Coins,
    title: "حباب طلا و دلار نهفته",
    desc: "محاسبه خودکار حباب سکه امامی، بهار، نیم، ربع و صندوق‌های طلا بر مبنای نرخ آزاد دلار.",
    visual: (
      <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
        <span className="flex items-center gap-2 font-bold">
          <Image src="/brands/gold.svg" alt="طلا" width={20} height={20} unoptimized />
          صندوق طلا
        </span>
        <span className="rounded-full bg-income/15 px-2.5 py-0.5 text-[11px] font-bold text-income">
          حباب ۱٫۸٪
        </span>
      </div>
    ),
  },
  {
    icon: BellRing,
    title: "هشدار قیمت لحظه‌ای",
    desc: "تنظیم قیمت هدف برای طلا، ارز و رمزارز؛ به‌محض عبور قیمت، اعلان Web Push دریافت می‌کنید.",
    visual: (
      <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-ink">
          <BellRing size={14} />
        </span>
        <span className="truncate font-semibold">
          تتر به قیمت هدف رسید!
        </span>
      </div>
    ),
  },
  {
    icon: CalendarClock,
    title: "یادآور خودکار اقساط وام",
    desc: "ارسال یادآور دقیق ۳ روز قبل و در روز سررسید قسط وام به وقت تهران، بدون فراموشی.",
    visual: (
      <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
        <span className="font-semibold">سررسید قسط بلوبانک</span>
        <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold text-warning">
          ۳ روز مانده
        </span>
      </div>
    ),
  },
  {
    icon: Globe,
    title: "تقویم اقتصادی و ترس و طمع",
    desc: "پیگیری رویدادهای مهم آمریکا (NFP، CPI، نرخ بهره) به وقت تهران در کنار شاخص ترس و طمع کریپتو.",
    visual: (
      <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
        <span className="font-semibold">CPI آمریکا</span>
        <span className="muted text-[11px]">۱۷:۰۰ به وقت تهران</span>
      </div>
    ),
  },
  {
    icon: HandCoins,
    title: "مدیریت طلب و بدهی",
    desc: "ثبت و تسویه حساب‌های قرض و دین با تاریخ شمسی، جدا از آمار خرج‌های روزمره.",
    visual: (
      <div className="mt-5 grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
        <div className="rounded-xl bg-income/12 px-2 py-2 text-income">طلبکارم</div>
        <div className="rounded-xl bg-danger/12 px-2 py-2 text-danger">بدهکارم</div>
      </div>
    ),
  },
  {
    icon: Tags,
    title: "دسته‌بندی‌های سفارشی",
    desc: "ساخت دسته‌بندی دلخواه با نام، رنگ و آیکون اختصاصی برای درآمد و هزینه‌های روزانه.",
    visual: (
      <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold">
        <span className="rounded-full border border-line bg-bg px-2.5 py-1">خوراک</span>
        <span className="rounded-full border border-line bg-bg px-2.5 py-1">رفت‌وآمد</span>
        <span className="rounded-full bg-accent px-2.5 py-1 text-accent-ink">+ جدید</span>
      </div>
    ),
  },
  {
    icon: Moon,
    title: "حالت شب و نصب PWA",
    desc: "طراحی واکنش‌گرا با تم روشن و تیره، قابل نصب روی صفحه اصلی اندروید و آیفون بدون اپ‌استور.",
    visual: (
      <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-line bg-[#141714] px-3.5 py-2.5 text-xs font-semibold text-[#f3f6f1]">
        <Moon size={14} className="text-[#c6f54d]" />
        <span>دارک‌مود چشم‌نواز</span>
      </div>
    ),
  },
];

export function LandingView() {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <LandingHeader />

      <main>
        {/* HERO SECTION */}
        <section
          id="hero"
          className="relative overflow-hidden px-5 pb-16 pt-10 md:pb-24 md:pt-14"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-12">
            {/* Text & CTAs */}
            <div className="text-center lg:text-start">
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs">
                <span className="h-2 w-2 rounded-full bg-accent" />
                وب‌اپ پیش‌رونده (PWA) مدیریت مالی شخصی
              </span>

              <h1 className="mb-5 text-3xl font-bold leading-[1.35] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]">
                با <span className="landing-underline-accent">مدیر مالی</span>؛ پول،
                اقساط و سرمایه‌ات یک‌جا روی حسابه!
              </h1>

              <p className="muted mx-auto mb-8 max-w-xl text-base leading-8 lg:mx-0">
                بدون نیاز به دانش حسابداری؛ دخل‌وخرج، حساب‌های بانکی، وام‌های ۲۹
                بانک، اقساط اسنپ‌پی و تارا، سبد دارایی و قیمت‌های زنده طلا، دلار،
                کریپتو و بورس را در یک محیط ساده، شمسی و همیشه در دسترس مدیریت
                کنید.
              </p>

              <div className="mb-6 flex flex-wrap items-start justify-center gap-3 lg:justify-start">
                <Link
                  href="/register"
                  className="accent-btn inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-bold"
                >
                  شروع رایگان
                </Link>
                <DemoLoginButton />
                <PwaInstallButton />
              </div>

              <div className="muted flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-income" />
                  تقویم شمسی و واحد تومان
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-income" />
                  بدون نیاز به اپ‌استور
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-income" />
                  پشتیبانی از حالت شب
                </span>
              </div>
            </div>

            {/* Hero Phone Mockup */}
            <div className="flex justify-center lg:justify-end">
              <HeroPhoneMockup />
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS STRIP */}
        <section
          aria-label="آمار امکانات کلیدی"
          className="border-y border-line bg-card/70 px-5 py-10"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 text-center md:grid-cols-4">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label}>
                <p className="mb-1 text-3xl font-bold text-ink">{item.value}</p>
                <p className="muted text-sm font-medium">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* DEDICATED GOLD MARKET & IRAN STOCK EXCHANGE SHOWCASE */}
        <MarketsGoldIranSection />

        {/* 4 ALTERNATING ZIGZAG FEATURES */}
        <section id="features" className="bg-card/40 px-5 py-20 md:py-28">
          <div className="mx-auto max-w-6xl space-y-24 md:space-y-28">
            {/* Feature 1 */}
            <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="mb-2 text-xs font-bold text-ink/70">
                  <span className="me-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
                  مدیریت حساب‌ها و ثبت هوشمند
                </p>
                <h2 className="mb-4 text-2xl font-bold leading-snug text-ink md:text-3xl">
                  حساب‌های بانکی و دفتر کل خودکار
                </h2>
                <p className="muted text-base leading-8">
                  درآمد، خرج و انتقال بین حساب‌ها را با تاریخ شمسی ثبت کنید تا
                  موجودی هر حساب بانکی به‌صورت خودکار به‌روزرسانی شود. همچنین با
                  ماژول تشخیص پیامک‌های بانکی، ثبت تراکنش‌های روزانه سریع‌تر و
                  بی‌خطاتر انجام می‌شود.
                </p>
              </div>
              <div>
                <FeatureAccountsMockup />
              </div>
            </article>

            {/* Feature 2 */}
            <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="order-2 lg:order-1">
                <FeatureStatsMockup />
              </div>
              <div className="order-1 lg:order-2">
                <p className="mb-2 text-xs font-bold text-ink/70">
                  <span className="me-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
                  گزارش‌ها و تحلیل مالی
                </p>
                <h2 className="mb-4 text-2xl font-bold leading-snug text-ink md:text-3xl">
                  صفر تا صدِ خرج‌و‌مخارج روی نمودار
                </h2>
                <p className="muted text-base leading-8">
                  در یک نگاه ببینید مانده ماهانه و سالانه‌تان چقدر است و بیشترین
                  بخش بودجه شما صرف چه دسته‌بندی‌هایی می‌شود. اقساط پرداخت‌نشده
                  تا لحظه تسویه به‌عنوان تعهد نگه داشته می‌شوند تا آمار خرج واقعی
                  شما همیشه دقیق بماند.
                </p>
              </div>
            </article>

            {/* Feature 3 */}
            <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="mb-2 text-xs font-bold text-ink/70">
                  <span className="me-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
                  سررسید مالی و تعهدات
                </p>
                <h2 className="mb-4 text-2xl font-bold leading-snug text-ink md:text-3xl">
                  فراموشی قسط وام و اسنپ‌پی؟ هرگز!
                </h2>
                <p className="muted text-base leading-8">
                  خریدهای اقساطی از سرویس‌های{" "}
                  <strong className="text-ink">
                    اسنپ‌پی، ترب‌پی، دیجی‌پی و تارا
                  </strong>{" "}
                  را در کنار وام‌های{" "}
                  <strong className="text-ink">۲۹ بانک ایرانی</strong> یک‌جا رصد
                  کنید. اعلان‌های خودکار Web Push سه روز قبل و در روز سررسید قسط،
                  زمان پرداخت را به شما یادآوری می‌کنند.
                </p>
              </div>
              <div>
                <FeatureCommitmentsMockup />
              </div>
            </article>

            {/* Feature 4 */}
            <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="order-2 lg:order-1">
                <FeatureMarketsMockup />
              </div>
              <div className="order-1 lg:order-2">
                <p className="mb-2 text-xs font-bold text-ink/70">
                  <span className="me-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
                  سبد دارایی و ارزش‌گذاری لحظه‌ای
                </p>
                <h2 className="mb-4 text-2xl font-bold leading-snug text-ink md:text-3xl">
                  از مجموع دارایی تا ریز سود و زیان هر سرمایه‌گذاری
                </h2>
                <p className="muted text-base leading-8">
                  همه دارایی‌هایتان (نقد، طلای ۱۸ عیار، طلای جهانی، تتر،
                  ارزهای صرافی، کریپتو و سهام آمریکا) را همراه با مقدار و قیمت
                  خرید ثبت کنید. مدیر مالی ارزش روز مجموع سبد را بر پایه تومان
                  محاسبه می‌کند و برای هر سرمایه‌گذاری، میانگین خرید، درصد سود و
                  زیان و مبلغ دقیق سود یا ضرر را جداگانه نمایش می‌دهد.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* 3x3 ALL TOOLS GRID */}
        <section id="tools" className="bg-card/65 px-5 py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-3 text-3xl font-bold text-ink md:text-4xl">
                تمام ابزارها، یک‌جا
              </h2>
              <p className="muted text-base">
                هر ابزاری که برای مدیریت مالی شخصی و رصد بازار نیاز دارید، در
                مدیر مالی آماده است.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <article
                    key={tool.title}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-card p-6 shadow-xs"
                  >
                    <div>
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/25 text-ink">
                        <Icon size={20} />
                      </div>
                      <h3 className="mb-2 text-lg font-bold text-ink">
                        {tool.title}
                      </h3>
                      <p className="muted text-sm leading-7">{tool.desc}</p>
                    </div>
                    {tool.visual}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL CTA BANNER */}
        <section className="px-5 py-20 md:py-24">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#141714] p-8 text-[#f3f6f1] shadow-xl md:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#c6f54d]/15 px-3 py-1 text-xs font-bold text-[#c6f54d]">
                  رایگان · سریع · امن
                </span>
                <h2 className="mb-3 text-2xl font-bold leading-snug md:text-3xl">
                  همین حالا مدیریت مالی‌تان را حرفه‌ای و ساده کنید
                </h2>
                <p className="mb-6 text-sm leading-7 text-[#c8cfc3] md:text-base">
                  در کمتر از یک دقیقه حساب بسازید یا بدون ثبت‌نام، نسخه دمو را
                  امتحان کنید و تجربه کامل مدیر مالی را روی موبایل یا دسکتاپ
                  ببینید.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center rounded-xl bg-[#c6f54d] px-6 py-3 text-sm font-bold text-[#1a2208] hover:opacity-95"
                  >
                    ساخت حساب رایگان
                  </Link>
                  <PwaInstallButton variant="light" />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 lg:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-[#c6f54d]">
                  <ShieldCheck size={20} />
                  <h3 className="text-sm font-bold text-white">
                    امنیت و حریم خصوصی
                  </h3>
                </div>
                <p className="text-xs leading-7 text-[#c8cfc3]">
                  رمز عبور شما با استاندارد bcrypt هش می‌شود، نشست کاربری درون
                  کوکی امن httpOnly قرار می‌گیرد و با یک کلیک می‌توانید حالت
                  مخفی‌سازی موجودی را فعال کنید.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION (Native HTML details/summary for SEO & zero JS!) */}
        <section id="faq" className="px-5 pb-24 pt-4">
          <div className="mx-auto max-w-3xl">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-3xl font-bold text-ink md:text-4xl">
                سوالات پرتکرار
              </h2>
              <p className="muted text-base">
                پاسخ دقیق پرسش‌های رایج درباره امکانات، امنیت و نحوه نصب مدیر
                مالی.
              </p>
            </div>

            <div className="space-y-3">
              {LANDING_FAQS.map((item) => (
                <details
                  key={item.id}
                  className="faq-item group rounded-2xl border border-line bg-card px-5 py-4"
                >
                  <summary className="flex list-none items-center justify-between gap-4 text-sm font-bold text-ink md:text-base">
                    <span>{item.question}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bg text-ink transition-transform duration-200 group-open:rotate-45">
                      <Plus size={16} />
                    </span>
                  </summary>
                  <p className="muted mt-3 border-t border-line pt-3 text-sm leading-8">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-line bg-card px-5 py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-3 flex items-center gap-2.5">
              <BrandLogo size={38} />
              <div>
                <p className="text-base font-bold text-ink">مدیر مالی</p>
                <p className="muted text-xs">
                  دستیار هوشمند حسابداری شخصی و سرمایه‌گذاری
                </p>
              </div>
            </div>
            <p className="muted max-w-md text-sm leading-7">
              وب‌اپلیکیشن پیش‌رونده مدیریت مالی شخصی برای کاربران فارسی‌زبان؛
              ترکیبی از سادگی ثبت دخل‌وخرج، کنترل وام و اقساط BNPL و رصد لحظه‌ای
              بازارهای مالی ایران و جهان.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">دسترسی سریع</h3>
            <ul className="muted space-y-2.5 text-sm">
              <li>
                <a href="#markets" className="hover:text-ink">
                  بازار طلا و بورس
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-ink">
                  امکانات اصلی
                </a>
              </li>
              <li>
                <a href="#tools" className="hover:text-ink">
                  همه ابزارها
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-ink">
                  سوالات پرتکرار
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">شروع استفاده</h3>
            <ul className="muted space-y-2.5 text-sm">
              <li>
                <Link href="/register" className="hover:text-ink">
                  ثبت‌نام رایگان
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-ink">
                  ورود به حساب
                </Link>
              </li>
              <li>
                <Link href="/home" className="hover:text-ink">
                  داشبورد کاربری
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="muted mx-auto mt-10 max-w-6xl border-t border-line pt-6 text-center text-xs">
          © ۱۴۰۵ مدیر مالی — تمامی حقوق محفوظ است.
        </div>
      </footer>
    </div>
  );
}
