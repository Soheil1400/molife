import { Suspense } from "react";
import { AccountTransactionsView } from "@/component/bank-accounts/account-transactions-view";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";

async function AccountTransactionsPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AccountTransactionsView accountId={id} />;
}

export default function AccountTransactionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="px-4 pb-8">
          <PageHeaderSkeleton />
          <CardSkeleton rows={6} />
        </main>
      }
    >
      <AccountTransactionsPageContent params={params} />
    </Suspense>
  );
}
