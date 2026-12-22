"use client";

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
    <img
      src={logo}
      alt=""
      className="rounded-lg bg-white object-contain p-1"
      style={{ width: size, height: size }}
    />
  );
}
