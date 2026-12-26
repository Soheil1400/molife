"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, House, Landmark, Wallet } from "lucide-react";
import { PlusIcon } from "./plus-icon";
import { useApp } from "./providers";

const items = [
  { href: "/home", icon: House, key: "home" as const },
  { href: "/stats", icon: ChartColumn, key: "stats" as const },
  { href: "/add", icon: PlusIcon, key: "add" as const, primary: true },
  { href: "/assets", icon: Wallet, key: "assets" as const },
  { href: "/markets", icon: Landmark, key: "markets" as const },
];

function BottomNavBar({
  onAdd,
  pathname,
}: {
  onAdd: () => void;
  pathname: string | null;
}) {
  const { dict } = useApp();

  return (
    <div className="relative z-30 shrink-0 bg-bg px-4 pb-4 pt-8">
      <nav className="flex justify-center">
        <div className="flex w-full max-w-[398px] items-center justify-between rounded-full border border-line bg-card px-3 py-2 shadow-[var(--shadow-nav)]">
          {items.map((item) => {
            const Icon = item.icon;
            const active = Boolean(
              pathname && (pathname === item.href || pathname.startsWith(`${item.href}/`)),
            );
            if (item.primary) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={onAdd}
                  className="accent-btn -mt-7 flex h-14 w-14 items-center justify-center rounded-full shadow-[var(--shadow-fab)]"
                  aria-label={dict.add}
                >
                  <PlusIcon size={26} />
                </button>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-14 flex-col items-center gap-1 rounded-lg px-2 py-1 text-[11px] ${
                  active ? "text-ink" : "text-muted"
                }`}
              >
                <Icon size={20} />
                <span>{dict[item.key]}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function BottomNav({ onAdd }: { onAdd: () => void }) {
  const pathname = usePathname();
  return <BottomNavBar onAdd={onAdd} pathname={pathname} />;
}

export function BottomNavFallback({ onAdd }: { onAdd: () => void }) {
  return <BottomNavBar onAdd={onAdd} pathname={null} />;
}
