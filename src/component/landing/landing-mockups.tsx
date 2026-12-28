import Image from "next/image";
import {
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Eye,
  Home,
  Landmark,
  LineChart,
  Plus,
  Rocket,
  Sparkles,
  Wallet,
} from "lucide-react";

export function HeroPhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[330px] select-none" aria-hidden="true">
      {/* Soft radial aura inspired by brand lime + mint */}
      <div className="landing-hero-aura pointer-events-none absolute -inset-6 -z-10 rounded-[48px]" />

      {/* Phone frame */}
      <div className="rounded-[40px] border-[7px] border-[#1c201b] bg-bg p-3 shadow-[0_28px_60px_rgba(20,28,16,0.22)]">
        {/* Dynamic notch */}
        <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-[#1c201b]" />

        {/* App header */}
        <div className="mb-3 flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Image
              src="/icons/icon-192.png"
              alt="لوگو مدیر مالی"
              width={28}
              height={28}
              className="rounded-lg"
              preload
              fetchPriority="high"
            />
            <div>
              <p className="text-[11px] font-bold text-ink">سهیل عزیز خوش اومدی</p>
              <p className="muted text-[9px]">دی ۱۴۰۵</p>
            </div>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-card text-[10px] font-bold">
            س
          </span>
        </div>

        {/* Main balance card */}
        <div className="card mb-2.5 p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="muted text-[10px]">دارایی کل</span>
            <Eye size={13} className="muted" />
          </div>
          <div className="mb-3 flex items-baseline gap-1">
            <span className="text-lg font-bold tracking-tight text-ink">
              ۲٬۴۲۴٬۶۰۴٬۱۲۶
            </span>
            <span className="muted text-[10px]">تومان</span>
          </div>

          {/* Goal progress */}
          <div className="mb-1.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2 py-0.5 text-[9px] font-bold text-ink">
              <Rocket size={10} /> چیز زیادی نمونده
            </span>
            <span className="text-[10px] font-bold text-ink">۸۱٪</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full w-[81%] rounded-full bg-accent" />
          </div>
        </div>

        {/* Monthly summary */}
        <div className="mb-2.5 grid grid-cols-2 gap-2">
          <div className="card p-2.5">
            <p className="muted mb-1 text-[9px]">درآمد این ماه</p>
            <p className="text-xs font-bold text-income">۵۸٬۰۰۰٬۰۰۰</p>
          </div>
          <div className="card p-2.5">
            <p className="muted mb-1 text-[9px]">هزینه این ماه</p>
            <p className="text-xs font-bold text-danger">۲۷٬۷۱۴٬۸۴۸</p>
          </div>
        </div>

        {/* Bank accounts summary */}
        <div className="card mb-2.5 flex items-center justify-between p-3">
          <div>
            <p className="muted text-[9px]">حساب‌های بانکی</p>
            <p className="text-xs font-bold text-ink">۷٬۶۲۰٬۹۰۰ تومان</p>
          </div>
          <div className="flex -space-x-2 space-x-reverse">
            <Image
              src="/brands/banks/blubank.png"
              alt="بلوبانک"
              width={24}
              height={24}
              className="rounded-full border-2 border-card bg-white"
            />
            <Image
              src="/brands/banks/mellat.png"
              alt="بانک ملت"
              width={24}
              height={24}
              className="rounded-full border-2 border-card bg-white"
            />
          </div>
        </div>

        {/* Quick nav tiles */}
        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold">
          <div className="card py-2.5">قسط‌ها</div>
          <div className="card py-2.5">وام‌ها</div>
          <div className="card py-2.5">قرض و دین</div>
        </div>

        {/* Mini watchlist preview */}
        <div className="card mb-3 flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <Image
              src="/brands/tether.svg"
              alt="تتر"
              width={24}
              height={24}
              unoptimized
              className="h-6 w-6 rounded-full border border-line bg-card object-cover"
            />
            <div>
              <p className="text-[10px] font-bold">تتر</p>
              <p className="muted text-[8px]">لحظه‌ای</p>
            </div>
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold">۲۹۰٬۳۹۹ ت</p>
            <p className="text-[8px] font-semibold text-income">+۰٫۸۲٪</p>
          </div>
        </div>

        {/* Bottom floating nav pill */}
        <div className="relative flex items-center justify-between rounded-full border border-line bg-card px-4 py-2 shadow-sm">
          <div className="flex flex-col items-center text-ink">
            <Home size={13} />
            <span className="text-[8px] font-bold">خانه</span>
          </div>
          <div className="muted flex flex-col items-center">
            <LineChart size={13} />
            <span className="text-[8px]">آمار</span>
          </div>
          <div className="-mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-ink shadow-md">
            <Plus size={18} strokeWidth={2.5} />
          </div>
          <div className="muted flex flex-col items-center">
            <Wallet size={13} />
            <span className="text-[8px]">دارایی</span>
          </div>
          <div className="muted flex flex-col items-center">
            <Landmark size={13} />
            <span className="text-[8px]">بازار</span>
          </div>
        </div>
      </div>

      {/* Floating pill badge */}
      <div className="card absolute -end-4 top-24 hidden items-center gap-2 px-3 py-2 sm:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-ink">
          <BellRing size={14} />
        </span>
        <div>
          <p className="text-[10px] font-bold text-ink">یادآور قسط وام</p>
          <p className="muted text-[9px]">۳ روز مانده به سررسید</p>
        </div>
      </div>

      {/* Floating asset badge */}
      <div className="card absolute -start-4 bottom-28 hidden items-center gap-2 px-3 py-2 sm:flex">
        <Image
          src="/brands/bitcoin.svg"
          alt="بیت‌کوین"
          width={22}
          height={22}
          unoptimized
        />
        <div>
          <p className="text-[10px] font-bold text-ink">ارزش لحظه‌ای سبد</p>
          <p className="text-[9px] font-semibold text-income">+۲٫۴۱٪ امروز</p>
        </div>
      </div>
    </div>
  );
}

export function FeatureAccountsMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4" aria-hidden="true">
      {/* Total balance card */}
      <div className="card mb-3 p-4">
        <p className="muted mb-1 text-xs">مجموع موجودی حساب‌ها</p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-ink">۷٬۶۲۰٬۹۰۰</span>
          <span className="muted text-xs">تومان</span>
        </div>
      </div>

      {/* Primary account with lime border matching real app */}
      <div className="relative mb-3 rounded-2xl border-2 border-accent bg-card p-4 shadow-md">
        <span className="absolute -top-2.5 start-4 rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-ink">
          ★ حساب پیش‌فرض
        </span>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/brands/banks/blubank.png"
              alt="بلوبانک"
              width={40}
              height={40}
              className="rounded-xl bg-white p-0.5"
            />
            <div>
              <p className="text-sm font-bold text-ink">پس‌انداز</p>
              <p className="muted text-xs">بلوبانک · ۱۷۴ تراکنش</p>
            </div>
          </div>
          <p className="text-sm font-bold text-ink">۴٬۵۲۰٬۹۰۰ ت</p>
        </div>
      </div>

      {/* Secondary account */}
      <div className="card mb-3 flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Image
            src="/brands/banks/mellat.png"
            alt="بانک ملت"
            width={40}
            height={40}
            className="rounded-xl bg-white p-0.5"
          />
          <div>
            <p className="text-sm font-bold text-ink">کارت حقوق</p>
            <p className="muted text-xs">بانک ملت · ۱۲۳۴</p>
          </div>
        </div>
        <p className="text-sm font-bold text-ink">۳٬۱۰۰٬۰۰۰ ت</p>
      </div>

      {/* Smart SMS floating strip */}
      <div className="card ms-auto flex w-fit items-center gap-2 border-accent/60 px-3.5 py-2 text-xs">
        <Sparkles size={14} className="text-ink" />
        <span className="font-semibold text-ink">
          تشخیص خودکار پیامک بانکی (Smart Paste)
        </span>
      </div>
    </div>
  );
}

export function FeatureStatsMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4" aria-hidden="true">
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="muted text-xs">گزارش دی ۱۴۰۵</p>
            <p className="text-lg font-bold text-ink">جزئیات دسته‌بندی‌ها</p>
          </div>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-ink">
            خرج ماه
          </span>
        </div>

        <div className="mb-5 flex items-center gap-5">
          {/* Crisp SVG Donut Chart */}
          <svg
            viewBox="0 0 120 120"
            className="h-28 w-28 shrink-0"
            role="img"
            aria-label="نمودار سهم دسته‌بندی هزینه‌ها"
          >
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="var(--line)"
              strokeWidth="16"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#c6f54d"
              strokeWidth="16"
              strokeDasharray="215 289"
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#2f80ed"
              strokeWidth="16"
              strokeDasharray="52 289"
              strokeDashoffset="-218"
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#ff795c"
              strokeWidth="16"
              strokeDasharray="22 289"
              strokeDashoffset="-270"
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <text
              x="60"
              y="56"
              textAnchor="middle"
              className="fill-ink text-[12px] font-bold"
            >
              ۲۷٫۷
            </text>
            <text
              x="60"
              y="72"
              textAnchor="middle"
              className="fill-muted text-[9px]"
            >
              میلیون ت
            </text>
          </svg>

          <div className="w-full space-y-2.5 text-xs">
            <div>
              <div className="mb-1 flex justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  وام و اقساط
                </span>
                <span>۷۴٪</span>
              </div>
              <div className="h-1.5 rounded-full bg-line">
                <div className="h-full w-[74%] rounded-full bg-accent" />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-info" />
                  خرید روزانه
                </span>
                <span>۱۸٪</span>
              </div>
              <div className="h-1.5 rounded-full bg-line">
                <div className="h-full w-[18%] rounded-full bg-info" />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-danger" />
                  کافه و رستوران
                </span>
                <span>۸٪</span>
              </div>
              <div className="h-1.5 rounded-full bg-line">
                <div className="h-full w-[8%] rounded-full bg-danger" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
          <span className="muted">اقساط پرداخت‌نشده در آمار خرج نمی‌آید</span>
          <CheckCircle2 size={15} className="shrink-0 text-income" />
        </div>
      </div>
    </div>
  );
}

export function FeatureCommitmentsMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4" aria-hidden="true">
      {/* Loan card */}
      <div className="card mb-3 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Image
              src="/brands/banks/blubank.png"
              alt="بلوبانک"
              width={32}
              height={32}
              className="rounded-lg bg-white p-0.5"
            />
            <div>
              <p className="text-sm font-bold text-ink">وام بلوبانک · قسط ۵</p>
              <p className="muted text-[11px]">سررسید: ۱ بهمن ۱۴۰۵</p>
            </div>
          </div>
          <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[10px] font-bold text-warning">
            ۲۵ روز مانده
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-line pt-3">
          <span className="text-sm font-bold text-ink">۶٬۶۲۱٬۴۳۷ تومان</span>
          <span className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-ink">
            پرداخت
          </span>
        </div>
      </div>

      {/* BNPL installment group */}
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-ink">خریدهای اقساطی بهمن ۱۴۰۵</p>
          <span className="text-xs font-bold text-ink">۱٬۴۵۰٬۰۰۰ ت</span>
        </div>
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-bg p-2.5">
            <div className="flex items-center gap-2">
              <Image
                src="/brands/snapp-pay.svg"
                alt="اسنپ‌پی"
                width={22}
                height={22}
                unoptimized
              />
              <span className="font-semibold">اسنپ‌پی (۴ قسطه)</span>
            </div>
            <span className="font-bold">۱٬۲۵۰٬۰۰۰ ت</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-bg p-2.5">
            <div className="flex items-center gap-2">
              <Image
                src="/brands/tara.svg"
                alt="تارا"
                width={22}
                height={22}
                unoptimized
              />
              <span className="font-semibold">تارا (۲ قسطه)</span>
            </div>
            <span className="font-bold">۲۰۰٬۰۰۰ ت</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[11px]">
          <span className="muted">پشتیبانی کامل از:</span>
          <div className="flex items-center gap-2">
            <Image
              src="/brands/digipay.svg"
              alt="دیجی‌پی"
              width={20}
              height={20}
              unoptimized
            />
            <Image
              src="/brands/torob-pay.png"
              alt="ترب‌پی"
              width={20}
              height={20}
              className="rounded"
            />
            <Image
              src="/brands/snapp-pay.svg"
              alt="اسنپ‌پی"
              width={20}
              height={20}
              unoptimized
            />
            <Image
              src="/brands/tara.svg"
              alt="تارا"
              width={20}
              height={20}
              unoptimized
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const PORTFOLIO_ROWS = [
  {
    name: "والگلد",
    qty: "۱۰ گرم · میانگین ۱۸٬۴۲۰٬۰۰۰ ت",
    value: "۲۴۵٬۱۱۱٬۰۰۰ ت",
    pnl: "+۳۳٫۱٪",
    pnlAmount: "+۶۰٬۹۱۱٬۰۰۰ ت",
    up: true,
    icon: "/brands/wallgold.svg",
    svg: true,
  },
  {
    name: "اتریوم",
    qty: "۰٫۸ واحد · خرید دلاری ثبت‌شده",
    value: "۳۷۰٬۴۵۵٬۴۸۷ ت",
    pnl: "+۲۱٫۴٪",
    pnlAmount: "+۶۵٬۲۹۰٬۰۰۰ ت",
    up: true,
    icon: "/brands/ethereum.svg",
    svg: true,
  },
  {
    name: "سهام انویدیا",
    qty: "۸ سهم · NVDA",
    value: "۳۲۹٬۴۳۳٬۶۴۷ ت",
    pnl: "+۱۴٫۸٪",
    pnlAmount: "+۴۲٬۴۷۰٬۰۰۰ ت",
    up: true,
    icon: "/brands/nvda.svg",
    svg: true,
  },
  {
    name: "تتر",
    qty: "۱٬۸۱۰ واحد · نقد دلاری",
    value: "۵۲۵٬۶۲۲٬۱۹۰ ت",
    pnl: "-۰٫۱۰٪",
    pnlAmount: "-۵۲۵٬۰۰۰ ت",
    up: false,
    icon: "/brands/tether.svg",
    svg: true,
  },
];

export function FeatureMarketsMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[400px] py-4" aria-hidden="true">
      <div className="card p-4">
        {/* Total portfolio summary */}
        <div className="mb-3 rounded-2xl border border-line bg-bg p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="muted text-[11px]">مجموع ارزش روز دارایی‌ها</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-income/15 px-2.5 py-0.5 text-[10px] font-bold text-income">
              <span className="h-1.5 w-1.5 rounded-full bg-income" /> ارزش لحظه‌ای
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-ink">۲٬۴۲۴٬۶۰۴٬۱۲۶</span>
              <span className="muted text-[11px]">تومان</span>
            </div>
            <span className="inline-flex items-center gap-0.5 rounded-lg bg-income/15 px-2 py-0.5 text-[11px] font-bold text-income">
              <ArrowUpRight size={12} /> +۱۸٫۴٪ سود کل
            </span>
          </div>
        </div>

        {/* Per-asset PnL breakdown */}
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-xs font-bold text-ink">ریز سود و زیان هر سرمایه‌گذاری</p>
          <span className="muted text-[10px]">میانگین خرید · ارزش روز</span>
        </div>

        <div className="space-y-2">
          {PORTFOLIO_ROWS.map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between rounded-xl border border-line bg-bg px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <Image
                  src={row.icon}
                  alt={row.name}
                  width={32}
                  height={32}
                  unoptimized={row.svg}
                  className="h-8 w-8 shrink-0 rounded-full border border-line bg-card object-cover"
                />
                <div>
                  <p className="text-xs font-bold text-ink">{row.name}</p>
                  <p className="muted text-[10px]">{row.qty}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-ink">{row.value}</p>
                <p
                  className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                    row.up ? "text-income" : "text-danger"
                  }`}
                >
                  <span>{row.pnlAmount}</span>
                  <span>({row.pnl})</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const ONLINE_GOLD_PLATFORMS = [
  { name: "میلی", src: "/brands/milli.svg", svg: true },
  { name: "والگلد", src: "/brands/wallgold.svg", svg: true },
  { name: "ملی‌گلد", src: "/brands/melligold.png", svg: false },
  { name: "داریک", src: "/brands/daric.svg", svg: true },
  { name: "زرپین", src: "/brands/zarpin.svg", svg: true },
];

const DOMESTIC_GOLD_ITEMS = [
  { name: "سکه امامی", src: "/brands/emami.jpg" },
  { name: "بهار آزادی", src: "/brands/bahar.jpg" },
  { name: "نیم سکه", src: "/brands/half.jpg" },
  { name: "ربع سکه", src: "/brands/quarter.jpg" },
  { name: "مثقال طلا", src: "/brands/mesghal.jpg" },
  { name: "طلای ۱۸ عیار", src: "/brands/gold18.jpg" },
  { name: "طلای ۲۴ عیار", src: "/brands/gold24.jpg" },
];

const IRAN_BOURSE_GROUPS = [
  {
    title: "سهام بورس ایران",
    desc: "گروه‌بندی‌شده بر اساس صنعت و ارزش بازار همراه با شاخص کل",
    badge: "سهام + شاخص",
    icon: "/brands/iran-stock.svg",
  },
  {
    title: "صندوق‌های اهرمی",
    desc: "رصد سریع قیمت، تغییر روزانه و عملکرد صندوق‌های اهرمی بازار",
    badge: "اهرمی",
    icon: "/brands/iran-leveraged.svg",
  },
  {
    title: "صندوق‌های درآمد ثابت",
    desc: "پیگیری صندوق‌های کم‌ریسک برای پارک پول و مدیریت نقدینگی",
    badge: "درآمد ثابت",
    icon: "/brands/iran-fixed-income.svg",
  },
  {
    title: "صندوق‌های طلا",
    desc: "محاسبه خودکار درصد حباب و دلار نهفته هر صندوق طلا",
    badge: "حباب + دلار نهفته",
    icon: "/brands/gold.svg",
  },
  {
    title: "صندوق‌های نقره",
    desc: "پوشش تخصصی صندوق‌های مبتنی بر نقره در بورس ایران",
    badge: "نقره",
    icon: "/brands/silver.svg",
  },
];

export function MarketsGoldIranSection() {
  return (
    <section
      id="markets"
      aria-labelledby="markets-heading"
      className="px-5 py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-bold text-ink">
            <span className="h-2 w-2 rounded-full bg-accent" />
            مزیت متمایز مدیر مالی
          </span>
          <h2
            id="markets-heading"
            className="mb-3 text-2xl font-bold leading-snug text-ink md:text-4xl"
          >
            جامع‌ترین بخش بازار طلا و بورس ایران در یک اپ مالی
          </h2>
          <p className="muted text-base leading-8">
            برخلاف اپ‌های حسابداری معمولی که فقط خرج‌و‌مخارج را ثبت می‌کنند،
            مدیر مالی بازار کامل{" "}
            <strong className="text-ink">طلای آنلاین، صندوق طلا، سکه</strong> و
            تمام لایه‌های <strong className="text-ink">بورس ایران</strong> را
            مستقیم در کنار سبد دارایی شما قرار می‌دهد.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Gold Market Card */}
          <article className="card flex flex-col justify-between p-6 md:p-7">
            <div>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="mb-1.5 inline-block rounded-full bg-warning/15 px-3 py-0.5 text-[11px] font-bold text-warning">
                    ۳ لایه تخصصی طلا
                  </span>
                  <h3 className="text-xl font-bold text-ink md:text-2xl">
                    بازار طلا؛ آنلاین، صندوق و سکه
                  </h3>
                </div>
                <Image
                  src="/brands/gold.svg"
                  alt="بازار طلا"
                  width={42}
                  height={42}
                  unoptimized
                  className="shrink-0"
                />
              </div>

              <div className="space-y-4">
                {/* Online Gold Platforms */}
                <div className="rounded-2xl border border-line bg-bg p-4">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-ink">
                      ۱. پلتفرم‌های طلای آنلاین
                    </h4>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-ink">
                      مقایسه لحظه‌ای
                    </span>
                  </div>
                  <p className="muted mb-3 text-xs leading-6">
                    رصد و مقایسه نرخ خرید و فروش طلا در پلتفرم‌های محبوب ایران
                    در یک صفحه:
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {ONLINE_GOLD_PLATFORMS.map((p) => (
                      <span
                        key={p.name}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 py-1.5 text-xs font-semibold text-ink"
                      >
                        <Image
                          src={p.src}
                          alt={p.name}
                          width={20}
                          height={20}
                          unoptimized={p.svg}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        {p.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Gold Funds */}
                <div className="rounded-2xl border border-line bg-bg p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-ink">
                      ۲. صندوق‌های طلای بورس
                    </h4>
                    <span className="rounded-full bg-income/15 px-2.5 py-0.5 text-[10px] font-bold text-income">
                      حباب + دلار نهفته
                    </span>
                  </div>
                  <p className="muted text-xs leading-6">
                    محاسبه خودکار درصد حباب و دلار نهفته هر صندوق طلا برای
                    تصمیم‌گیری دقیق‌تر در خرید و فروش.
                  </p>
                </div>

                {/* Coins & Domestic Gold */}
                <div className="rounded-2xl border border-line bg-bg p-4">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-ink">
                      ۳. سکه و طلای داخلی
                    </h4>
                    <span className="muted text-[10px] font-semibold">
                      با حباب‌سنج دلار آزاد
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {DOMESTIC_GOLD_ITEMS.map((item) => (
                      <span
                        key={item.name}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 py-1.5 text-xs font-semibold text-ink"
                      >
                        <Image
                          src={item.src}
                          alt={item.name}
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] rounded-full object-cover"
                        />
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Iran Stock Exchange Card */}
          <article className="card flex flex-col justify-between p-6 md:p-7">
            <div>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="mb-1.5 inline-block rounded-full bg-info/15 px-3 py-0.5 text-[11px] font-bold text-info">
                    ۵ دسته تخصصی بورس
                  </span>
                  <h3 className="text-xl font-bold text-ink md:text-2xl">
                    بورس ایران؛ از سهام تا نقره
                  </h3>
                </div>
                <Image
                  src="/brands/iran-stock.svg"
                  alt="بورس ایران"
                  width={42}
                  height={42}
                  unoptimized
                  className="shrink-0"
                />
              </div>

              <div className="space-y-2.5">
                {IRAN_BOURSE_GROUPS.map((group) => (
                  <div
                    key={group.title}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-card p-1.5">
                        <Image
                          src={group.icon}
                          alt={group.title}
                          width={26}
                          height={26}
                          unoptimized
                        />
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-ink">
                          {group.title}
                        </h4>
                        <p className="muted text-xs leading-6">{group.desc}</p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] font-bold text-ink sm:inline-block">
                      {group.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-accent/60 bg-accent/15 px-4 py-3 text-xs">
              <span className="font-bold text-ink">
                کش هوشمند متناسب با ساعات بازار بورس و تقویم تعطیلات رسمی ایران
              </span>
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-ink">
                جایگزینی خودکار منبع داده
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
