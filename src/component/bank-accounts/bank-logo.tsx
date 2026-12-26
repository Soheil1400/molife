"use client";

import { Wallet } from "lucide-react";
import { AppImage } from "@/component/app-image";
import { bankBrand } from "@/utils/bank-brands";

export function BankLogo({ slug, size = 40 }: { slug: string; size?: number }) {
  const bank = bankBrand(slug);
  if (!bank.logo) {
    return (
      <span
        className="inline-flex items-center justify-center rounded-full bg-white text-ink"
        style={{ width: size, height: size }}
      >
        <Wallet size={Math.round(size * 0.5)} aria-hidden="true" />
      </span>
    );
  }
  return (
    <AppImage
      src={bank.logo}
      size={size}
      className="rounded-full bg-white object-contain p-1"
    />
  );
}
