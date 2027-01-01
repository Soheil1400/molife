import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/server/admin/auth";
import { Busy } from "@/component/admin/admin-loading";
import { AdminDashboard } from "@/component/admin/admin-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Molife | پنل مدیریت",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const admin = await requireAdmin();
  if (!admin) {
    return <main dir="rtl" className="grid min-h-dvh place-items-center p-8">
      <section className="card max-w-md space-y-4 p-8 text-center">
        <h1 className="text-xl font-bold">دسترسی محدود</h1>
        <p className="text-sm text-muted">این بخش فقط برای حساب‌های مدیر Molife قابل دسترسی است.</p>
        <Link href="/home" className="accent-btn block rounded-xl px-5 py-3 font-semibold">بازگشت به برنامه</Link>
      </section>
    </main>;
  }
  return <AdminDashboard admin={{ name: admin.name, email: admin.email }} />;
}

export default function AdminPage() {
  return <Suspense fallback={<Busy fullScreen label="در حال بررسی دسترسی" />}><AdminGate /></Suspense>;
}
