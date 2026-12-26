import { requireUser } from "@/server/require-user";
import { createBankAccount, listBankAccounts } from "@/server/bank-accounts";
import { parseBankAccountInput } from "@/utils/bank-accounts";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const accounts = await listBankAccounts(user.userId);
  return Response.json({ accounts }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const input = parseBankAccountInput(await request.json().catch(() => null));
  if (!input) return Response.json({ error: "invalid" }, { status: 400 });
  const account = await createBankAccount(user.userId, input);
  return Response.json({ account }, { status: 201 });
}
