"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SPLASH_MS = 3000;

export function SplashView() {
  const router = useRouter();
  const [playedOnce, setPlayedOnce] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function enterApp() {
      const started = Date.now();
      let loggedIn = false;
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        loggedIn = response.ok;
      } catch {
        loggedIn = false;
      }

      const remaining = Math.max(0, SPLASH_MS - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, remaining));
      if (cancelled) return;
      router.replace(loggedIn ? "/home" : "/login");
    }

    enterApp();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="splash-screen">
      <Image
        src={playedOnce ? "/splash/splash-last.png" : "/splash/splash.gif"}
        alt="مدیر مالی"
        width={430}
        height={932}
        preload
        fetchPriority="high"
        unoptimized
        className="splash-image"
        onLoad={() => {
          if (playedOnce) return;
          window.setTimeout(() => setPlayedOnce(true), SPLASH_MS);
        }}
      />
    </main>
  );
}
