import { AccountTransactionsView } from "@/component/bank-accounts/account-transactions-view";

export default async function AccountTransactionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AccountTransactionsView accountId={id} />;
}
