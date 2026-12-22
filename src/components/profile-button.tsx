"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useApp } from "./providers";

export function ProfileButton() {
  const { dict } = useApp();

  return (
    <Link
      href="/profile"
      className="card flex h-11 w-11 items-center justify-center"
      aria-label={dict.profile}
    >
      <UserRound size={18} />
    </Link>
  );
}
