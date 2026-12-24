"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApp } from "./providers";

export function BackButton({
  href = "/home",
  onClick,
  disabled,
}: {
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const { dict, locale } = useApp();
  const className = "card flex h-11 w-11 items-center justify-center";
  const icon = <ArrowRight size={18} className={locale === "en" ? "rotate-180" : ""} />;

  if (onClick) {
    return (
      <button type="button" disabled={disabled} onClick={onClick} className={className} aria-label={dict.back}>
        {icon}
      </button>
    );
  }

  return (
    <Link href={href} className={className} aria-label={dict.back}>
      {icon}
    </Link>
  );
}
