"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Locale, Theme } from "@/model/constants";
import { t } from "@/utils/i18n";
import { persistHideBalances, readHideBalances } from "@/utils/privacy";
import type { Dictionary } from "@/model/i18n";

let browserQueryClient: QueryClient | undefined;

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        networkMode: "always",
        retry: (count) => typeof navigator !== "undefined" && navigator.onLine && count < 1,
        refetchOnWindowFocus: true,
        refetchIntervalInBackground: false,
      },
      mutations: { networkMode: "always" },
    },
  });
}

function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

type AppContextValue = {
  locale: Locale;
  theme: Theme;
  dict: Dictionary;
  hideBalances: boolean;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  setHideBalances: (hidden: boolean) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fa");
  const [theme, setThemeState] = useState<Theme>("light");
  const [hideBalances, setHideBalancesState] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const storedLocale = localStorage.getItem("mm_locale");
      const storedTheme = localStorage.getItem("mm_theme");
      if (storedLocale === "fa" || storedLocale === "en") setLocaleState(storedLocale);
      if (storedTheme === "light" || storedTheme === "dark") {
        setThemeState(storedTheme);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setThemeState("dark");
      }
      setHideBalancesState(readHideBalances());
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("mm_locale", locale);
    localStorage.setItem("mm_theme", theme);
    persistHideBalances(hideBalances);
  }, [locale, theme, hideBalances, ready]);

  const value = useMemo(
    () => ({
      locale,
      theme,
      dict: t(locale),
      hideBalances,
      setLocale: setLocaleState,
      setTheme: setThemeState,
      setHideBalances: setHideBalancesState,
    }),
    [locale, theme, hideBalances],
  );

  return (
    <QueryClientProvider client={getQueryClient()}>
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </QueryClientProvider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within Providers");
  return context;
}
