"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Download,
  Loader2,
  Moon,
  Play,
  Share,
  Smartphone,
  Sun,
  X,
} from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { useApp } from "@/component/providers";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function DemoLoginButton({
  className = "",
  label = "امتحان نسخه دمو",
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDemo() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/demo", { method: "POST" });
      if (!response.ok) {
        setError("ورود دمو فعلاً در دسترس نیست.");
        setLoading(false);
        return;
      }
      router.push("/home");
      router.refresh();
    } catch {
      setError("خطا در اتصال. دوباره تلاش کنید.");
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDemo}
        disabled={loading}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-semibold text-ink shadow-sm hover:bg-bg ${className}`}
      >
        {loading ? <Loader2 size={17} className="animate-spin" /> : <Play size={16} />}
        <span>{loading ? "در حال ورود..." : label}</span>
      </button>
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </div>
  );
}

export function PwaInstallButton({
  className = "",
  variant = "ghost",
}: {
  className?: string;
  variant?: "ghost" | "light";
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function onClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  }

  const baseStyle =
    variant === "light"
      ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
      : "border-line bg-transparent text-ink hover:bg-card";

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${baseStyle} ${className}`}
      >
        <Download size={16} />
        <span>نصب وب‌اپ (PWA)</span>
      </button>

      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="card w-full max-w-md p-6 text-ink"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone size={20} />
                <h3 id="pwa-guide-title" className="text-lg font-bold">
                  نصب وب‌اپ مدیر مالی
                </h3>
              </div>
              <button
                type="button"
                aria-label="بستن"
                onClick={() => setShowGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-bg hover:opacity-80"
              >
                <X size={16} />
              </button>
            </div>
            <p className="muted mb-5 text-sm leading-7">
              مدیر مالی بدون نیاز به دانلود فایل یا اپ‌استور، مثل یک اپلیکیشن
              بومی روی صفحه اصلی گوشی شما نصب می‌شود:
            </p>
            <div className="space-y-3 text-sm leading-7">
              <div className="rounded-xl border border-line bg-bg p-3.5">
                <p className="mb-1 font-bold">در اندروید (Chrome)</p>
                <p className="muted">
                  منوی سه‌نقطه بالای مرورگر را بزنید و گزینه{" "}
                  <strong className="text-ink">Install app</strong> یا{" "}
                  <strong className="text-ink">Add to Home screen</strong> را
                  انتخاب کنید.
                </p>
              </div>
              <div className="rounded-xl border border-line bg-bg p-3.5">
                <p className="mb-1 flex items-center gap-1.5 font-bold">
                  <span>در آیفون (Safari)</span>
                  <Share size={14} />
                </p>
                <p className="muted">
                  دکمه <strong className="text-ink">Share</strong> پایین صفحه
                  را بزنید و سپس گزینه{" "}
                  <strong className="text-ink">Add to Home Screen</strong> را
                  انتخاب کنید.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="accent-btn mt-5 w-full rounded-xl py-2.5 text-sm font-bold"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function LandingHeader() {
  const { theme, setTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 180);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "border-b border-line bg-card/90 backdrop-blur-md"
          : "border-b border-transparent bg-bg/85 backdrop-blur-xs"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <BrandLogo size={38} />
          <div className="leading-tight">
            <span className="block text-base font-bold text-ink">مدیر مالی</span>
            <span className="muted block text-[11px]">
              حسابداری و سرمایه‌گذاری شخصی
            </span>
          </div>
        </Link>

        <nav
          aria-label="ناوبری اصلی"
          className="hidden items-center gap-7 text-sm font-medium text-ink/85 md:flex"
        >
          <a href="#markets" className="hover:text-ink">
            بازار طلا و بورس
          </a>
          <a href="#features" className="hover:text-ink">
            امکانات
          </a>
          <a href="#tools" className="hover:text-ink">
            ابزارها
          </a>
          <a href="#faq" className="hover:text-ink">
            سوالات پرتکرار
          </a>
          <Link href="/login" className="hover:text-ink">
            ورود
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label={theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تیره"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-ink hover:opacity-80"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Link
            href="/register"
            className={`accent-btn inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
              scrolled
                ? "translate-y-0 opacity-100"
                : "hidden md:inline-flex md:opacity-90"
            }`}
          >
            شروع رایگان
          </Link>
        </div>
      </div>
    </header>
  );
}
