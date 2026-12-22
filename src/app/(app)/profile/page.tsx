"use client";

import { useRouter } from "next/navigation";
import { Languages, LogOut, Moon, Sun } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { useApp } from "@/components/providers";

export default function ProfilePage() {
  const { dict, locale, theme, setLocale, setTheme } = useApp();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.profile}</h1>
        <BackButton href="/home" />
      </div>
      <section className="card mb-4 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Languages size={18} />
          <h2 className="font-semibold">{dict.language}</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`rounded-lg py-3 ${locale === "fa" ? "accent-btn font-semibold" : "bg-bg"}`}
            onClick={() => setLocale("fa")}
          >
            {dict.persian}
          </button>
          <button
            className={`rounded-lg py-3 ${locale === "en" ? "accent-btn font-semibold" : "bg-bg"}`}
            onClick={() => setLocale("en")}
          >
            {dict.english}
          </button>
        </div>
      </section>
      <section className="card mb-4 p-5">
        <div className="mb-3 flex items-center gap-2">
          {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
          <h2 className="font-semibold">{dict.theme}</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`rounded-lg py-3 ${theme === "light" ? "accent-btn font-semibold" : "bg-bg"}`}
            onClick={() => setTheme("light")}
          >
            {dict.light}
          </button>
          <button
            className={`rounded-lg py-3 ${theme === "dark" ? "accent-btn font-semibold" : "bg-bg"}`}
            onClick={() => setTheme("dark")}
          >
            {dict.dark}
          </button>
        </div>
      </section>
      <button
        onClick={logout}
        className="card flex w-full items-center justify-center gap-2 p-4 text-danger"
      >
        <LogOut size={18} />
        {dict.logout}
      </button>
    </main>
  );
}
