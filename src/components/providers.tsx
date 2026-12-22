"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale, Theme } from "@/lib/constants";
import { t, type Dictionary } from "@/lib/i18n";

type AppContextValue = {
  locale: Locale;
  theme: Theme;
  dict: Dictionary;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fa");
  const [theme, setThemeState] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedLocale = localStorage.getItem("mm_locale");
    const storedTheme = localStorage.getItem("mm_theme");
    if (storedLocale === "fa" || storedLocale === "en") setLocaleState(storedLocale);
    if (storedTheme === "light" || storedTheme === "dark") {
      setThemeState(storedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setThemeState("dark");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("mm_locale", locale);
    localStorage.setItem("mm_theme", theme);
  }, [locale, theme, ready]);

  const value = useMemo(
    () => ({
      locale,
      theme,
      dict: t(locale),
      setLocale: setLocaleState,
      setTheme: setThemeState,
    }),
    [locale, theme],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within Providers");
  return context;
}
