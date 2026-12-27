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
              width={22}
              height={22}
              unoptimized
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

const MARKET_ROWS = [
  {
    name: "تتر",
    sub: "ارز دیجیتال پایدار",
    price: "۲۹۰٬۳۹۹ ت",
    change: "-۰٫۱۰٪",
    up: false,
    icon: "/brands/tether.svg",
    svg: true,
  },
  {
    name: "والگلد",
    sub: "طلای ۱۸ عیار آنلاین",
    price: "۲۴٬۵۱۱٬۰۰۰ ت",
    change: "+۰٫۴۵٪",
    up: true,
    icon: "/brands/wallgold.svg",
    svg: true,
  },
  {
    name: "بیت‌کوین",
    sub: "BTC / USD",
    price: "$۵۰٬۰۶۳",
    change: "+۱٫۲۰٪",
    up: true,
    icon: "/brands/bitcoin.svg",
    svg: true,
  },
  {
    name: "S&P 500",
    sub: "شاخص بورس آمریکا",
    price: "۷٬۴۳۰٫۹۳",
    change: "+۰٫۷۱٪",
    up: true,
    icon: "/brands/sp500.svg",
    svg: true,
  },
  {
    name: "سهام انویدیا",
    sub: "NVDA · Nasdaq",
    price: "$۱۴۳٫۵۷",
    change: "+۰٫۷۲٪",
    up: true,
    icon: "/brands/nvda.svg",
    svg: true,
  },
];

export function FeatureMarketsMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4" aria-hidden="true">
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-ink">دیده‌بان بازارهای زنده</p>
            <p className="muted text-[11px]">به‌روزرسانی هوشمند در ساعات بازار</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-income/15 px-2.5 py-1 text-[10px] font-bold text-income">
            <span className="h-1.5 w-1.5 rounded-full bg-income" /> زنده
          </span>
        </div>

        <div className="space-y-2">
          {MARKET_ROWS.map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between rounded-xl border border-line bg-bg px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <Image
                  src={row.icon}
                  alt={row.name}
                  width={26}
                  height={26}
                  unoptimized={row.svg}
                />
                <div>
                  <p className="text-xs font-bold text-ink">{row.name}</p>
                  <p className="muted text-[10px]">{row.sub}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-ink">{row.price}</p>
                <p
                  className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                    row.up ? "text-income" : "text-danger"
                  }`}
                >
                  {row.up ? <ArrowUpRight size={11} /> : null}
                  {row.change}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
