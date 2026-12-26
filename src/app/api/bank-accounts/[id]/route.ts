import { requireUser } from "@/server/require-user";
import { deleteBankAccount, updateBankAccount } from "@/server/bank-accounts";
import { parseBalanceDigits, parseBankAccountInput, parseLastFourDigits } from "@/utils/bank-accounts";
import { isBankSlug } from "@/utils/bank-brands";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "invalid" }, { status: 400 });

  if ("balance" in body && Object.keys(body).length === 1) {
    const balance = parseBalanceDigits(body.balance);
    if (balance == null) return Response.json({ error: "invalid" }, { status: 400 });
    const account = await updateBankAccount(user.userId, id, { balance });
    return account ? Response.json({ account }) : Response.json({ error: "notFound" }, { status: 404 });
  }

  if (body.isDefault === true && Object.keys(body).every((key) => key === "isDefault")) {
    const account = await updateBankAccount(user.userId, id, { isDefault: true });
    return account ? Response.json({ account }) : Response.json({ error: "notFound" }, { status: 404 });
  }

  const input = parseBankAccountInput(body);
  if (input) {
    const account = await updateBankAccount(user.userId, id, input);
    return account ? Response.json({ account }) : Response.json({ error: "notFound" }, { status: 404 });
  }

  const patch: { bankSlug?: string; name?: string; lastFourDigits?: string | null; isDefault?: boolean } = {};
  if (typeof body.bankSlug === "string" && isBankSlug(body.bankSlug)) patch.bankSlug = body.bankSlug;
  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if ("lastFourDigits" in body) {
    const lastFourDigits = parseLastFourDigits(body.lastFourDigits);
    if (lastFourDigits === undefined) return Response.json({ error: "invalid" }, { status: 400 });
    patch.lastFourDigits = lastFourDigits;
  }
  if (typeof body.isDefault === "boolean") patch.isDefault = body.isDefault;
  if (Object.keys(patch).length === 0) return Response.json({ error: "invalid" }, { status: 400 });
  const account = await updateBankAccount(user.userId, id, patch);
  return account ? Response.json({ account }) : Response.json({ error: "notFound" }, { status: 404 });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deleted = await deleteBankAccount(user.userId, id);
  return deleted ? Response.json({ ok: true }) : Response.json({ error: "notFound" }, { status: 404 });
}
