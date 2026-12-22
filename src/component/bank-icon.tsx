"use client";

import { AppImage } from "@/component/app-image";
import { useLoanCatalog } from "@/utils/use-loan-catalog";

export function BankIcon({
  bank,
  size = 40,
}: {
  bank: string;
  size?: number;
}) {
  const catalog = useLoanCatalog();
  const logo = catalog.bankLogo(bank);
  if (!logo) return null;
  return (
    <AppImage
      src={logo}
      size={size}
      className="rounded-lg bg-white object-contain p-1"
    />
  );
}
