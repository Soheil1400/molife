"use client";

import { useRouter } from "next/navigation";
import { BackButton } from "@/component/back-button";
import { LoanGuide } from "@/component/loans/loan-guide";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import type { LoanOfferRecord } from "@/model/loan";

export function LoanGuideView() {
  const { dict, locale } = useApp();
  const router = useRouter();
  const catalog = useLoanCatalog();

  function handlePick(offer: LoanOfferRecord) {
    const params = new URLSearchParams({
      bank: offer.bank,
      rate: String(offer.rate),
    });
    router.push(`/loans/active?${params.toString()}`);
  }

  if (catalog.isPending) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        <CardSkeleton rows={4} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-ink">{locale === "fa" ? "راهنمای وام بانکی" : "Bank loan guide"}</h1>
        <BackButton href="/loans" />
      </PageHeader>

      <LoanGuide
        locale={locale}
        dict={dict}
        offers={catalog.offers}
        bankLabel={(id) => catalog.bankLabel(id, locale)}
        onPick={handlePick}
        hideHeader
      />
    </main>
  );
}
