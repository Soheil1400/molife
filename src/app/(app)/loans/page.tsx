import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoanHub } from "@/component/loans/loan-hub";

async function LoansRedirect({ searchParams }: {
  searchParams: Promise<{ bank?: string | string[]; rate?: string | string[] }>;
}) {
  const { bank, rate } = await searchParams;
  // Preserve old guide links that used /loans?bank=...&rate=....
  if (typeof bank === "string" && bank) {
    const params = new URLSearchParams({ bank });
    if (typeof rate === "string") params.set("rate", rate);
    redirect(`/loans/active?${params.toString()}`);
  }
  return null;
}

export default function LoansPage({ searchParams }: {
  searchParams: Promise<{ bank?: string | string[]; rate?: string | string[] }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <LoansRedirect searchParams={searchParams} />
      </Suspense>
      <LoanHub />
    </>
  );
}
