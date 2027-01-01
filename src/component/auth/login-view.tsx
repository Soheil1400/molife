"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { useApp } from "@/component/providers";
import { endOfflineSession } from "@/utils/offline/session";

export function LoginView() {
  const { dict } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (!response.ok) {
      setError(dict.loginFailed);
      return;
    }
    const result = await response.json();
    await endOfflineSession(false);
    window.location.assign(result.user?.isAdmin ? "/admin" : "/home");
  }

  async function loginDemo() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/demo", { method: "POST" });
    setLoading(false);
    if (!response.ok) {
      setError(dict.demoUnavailable);
      return;
    }
    await endOfflineSession(false);
    window.location.assign("/home");
  }

  return (
    <div className="phone-shell flex min-h-dvh flex-col justify-center px-5 py-10">
      <div className="card p-6">
        <div className="mb-6 flex items-center gap-3">
          <BrandLogo size={48} />
          <div>
            <h1 className="text-2xl font-bold">{dict.appName}</h1>
            <p className="muted text-sm">{dict.welcomeBack}</p>
          </div>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm muted">
              <Mail size={16} /> {dict.email}
            </span>
            <input
              className="w-full rounded-lg border border-line bg-bg px-4 py-3 outline-none"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm muted">
              <LockKeyhole size={16} /> {dict.password}
            </span>
            <input
              className="w-full rounded-lg border border-line bg-bg px-4 py-3 outline-none"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button className="accent-btn w-full rounded-lg py-3 font-semibold" disabled={loading}>
            {loading ? dict.loading : dict.login}
          </button>
          <button
            type="button"
            className="w-full rounded-lg border border-line bg-bg py-3 font-semibold"
            disabled={loading}
            onClick={() => loginDemo().catch(() => setError(dict.demoUnavailable))}
          >
            {dict.demoAccount}
          </button>
        </form>
        <p className="mt-5 text-center text-sm muted">
          {dict.noAccount}{" "}
          <Link href="/register" className="font-semibold text-ink">
            {dict.register}
          </Link>
        </p>
      </div>
    </div>
  );
}
