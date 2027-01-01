"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Languages, LogOut, Moon, RefreshCw, ShieldCheck, Sun, Target, UserRound } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { Field } from "@/component/field";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { Skeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { api } from "@/utils/client";
import { formatInputAmount, parseAmount, toLatinDigits } from "@/utils/format";
import { profileQuery, queryKeys } from "@/utils/queries";
import { OfflineSettings } from "@/component/profile/offline-settings";
import { endOfflineSession, getOfflineStatus } from "@/utils/offline/session";
import { pendingTransactions } from "@/utils/offline/queue";
import { PushSettings } from "@/component/profile/push-settings";
import { disablePush } from "@/utils/web-push-client";
import { updateWebApp } from "@/utils/update-web";
import type { UserProfile } from "@/utils/profile";
import type { Snack } from "@/model/ui";

export function ProfileView() {
  const { dict, locale, theme, setLocale, setTheme } = useApp();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profileQueryResult = useQuery(profileQuery());
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [job, setJob] = useState("");
  const [age, setAge] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [updating, setUpdating] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState("");
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  const profile = profileQueryResult.data?.profile;
  if (profile && !hydrated) {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setJob(profile.job);
    setAge(profile.age == null ? "" : String(profile.age));
    setGoalAmount(
      profile.goalAmount == null
        ? ""
        : formatInputAmount(String(Math.round(profile.goalAmount)), locale),
    );
    setHydrated(true);
  }

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  const saveProfile = useMutation({
    mutationFn: (payload: UserProfile) =>
      api<{ profile: UserProfile; isAdmin?: boolean }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: async (data) => {
      queryClient.setQueryData(queryKeys.profile, data);
      setError("");
      showSnack(dict.profileSaved);
    },
    onError: () => {
      setError(dict.error);
      showSnack(dict.error, "err");
    },
  });

  async function updateWeb() {
    if (updating) return;
    setUpdating(true);
    try {
      await updateWebApp();
    } catch {
      showSnack(dict.updateWebError, "err");
      setUpdating(false);
    }
  }

  async function logout() {
    try {
      if (!navigator.onLine || !getOfflineStatus().online) throw new Error("offline");
      if (await pendingTransactions().catch(() => getOfflineStatus().enabled ? 1 : 0)) {
        showSnack(locale === "fa" ? "ابتدا تراکنش‌های صف آفلاین را همگام کن." : "Sync pending transactions before logging out.", "warn");
        return;
      }
      await disablePush().catch(() => {});
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("logout_failed");
      await endOfflineSession(true);
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    } catch { showSnack(locale === "fa" ? "برای خروج به اینترنت وصل شو." : "Connect to the internet to log out.", "err"); }
  }

  function onSubmit(event: FormEvent, section: "personal" | "goal") {
    event.preventDefault();
    const previous = profileQueryResult.data?.profile;
    if (!previous || saveProfile.isPending) return;
    if (section === "personal") {
      const parsedAge = age.trim() ? Number(toLatinDigits(age).replace(/[^\d]/g, "")) : null;
      if (parsedAge != null && (parsedAge < 1 || parsedAge > 120)) {
        setError(dict.required);
        showSnack(dict.required, "warn");
        return;
      }
      saveProfile.mutate({ ...previous, firstName: firstName.trim(), lastName: lastName.trim(), job: job.trim(), age: parsedAge });
    } else {
      const parsedGoal = goalAmount.trim() ? parseAmount(goalAmount) : null;
      if (parsedGoal != null && (parsedGoal <= 0 || parsedGoal > 1e15)) {
        setError(dict.required);
        showSnack(dict.required, "warn");
        return;
      }
      saveProfile.mutate({ ...previous, goalAmount: parsedGoal });
    }
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.profile}</h1>
        <BackButton href="/home" />
      </PageHeader>

      {profileQueryResult.data?.isAdmin && <Link href="/admin" className="card mb-4 flex items-center justify-between gap-2 p-4 text-sm font-bold"><span>{locale === "fa" ? "پنل مدیریت" : "Admin dashboard"}</span><ShieldCheck size={19} /></Link>}
      {profileQueryResult.isPending ? (
        <section className="card mb-4 space-y-3 p-5">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </section>
      ) : (
        <div className="mb-4 space-y-4">
          <form className="card space-y-4 p-5" onSubmit={(event) => onSubmit(event, "personal")}>
            <div className="flex items-center gap-2">
              <UserRound size={18} />
              <h2 className="font-semibold">{dict.personalInfo}</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={dict.firstName} value={firstName} onChange={setFirstName} />
              <Field label={dict.lastName} value={lastName} onChange={setLastName} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={dict.job} value={job} onChange={setJob} />
              <Field
                label={dict.age}
                value={age}
                inputMode="numeric"
                onChange={(value) => setAge(toLatinDigits(value).replace(/[^\d]/g, "").slice(0, 3))}
              />
            </div>
            <button type="submit" className="accent-btn w-full rounded-lg py-3 font-semibold" disabled={saveProfile.isPending || !hydrated}>{dict.save}</button>
          </form>
          <form className="card space-y-4 p-5" onSubmit={(event) => onSubmit(event, "goal")}>
            <div className="flex items-center gap-2">
              <Target size={18} />
              <h2 className="font-semibold">{dict.financialGoal}</h2>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <Field
                label={dict.goalAmount}
                value={goalAmount}
                inputMode="numeric"
                onChange={(value) => setGoalAmount(formatInputAmount(value, locale))}
              />
              <button type="submit" className="accent-btn h-[50px] rounded-lg px-4 font-semibold" disabled={saveProfile.isPending || !hydrated}>{dict.save}</button>
            </div>
          </form>
          {error || profileQueryResult.isError ? (
            <p className="text-sm text-danger">{error || dict.error}</p>
          ) : null}
        </div>
      )}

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
      <PushSettings locale={locale} />
      <OfflineSettings />
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={updateWeb}
          disabled={updating}
          aria-busy={updating}
          className="card flex w-full items-center justify-center gap-2 p-3 text-sm font-semibold disabled:opacity-60"
        >
          <RefreshCw size={18} aria-hidden="true" className={updating ? "animate-spin" : ""} />
          {updating ? dict.updatingWeb : dict.updateWeb}
        </button>
        <button
          onClick={logout}
          className="card flex w-full items-center justify-center gap-2 p-3 text-sm text-danger"
        >
          <LogOut size={18} />
          {dict.logout}
        </button>
      </div>
      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
