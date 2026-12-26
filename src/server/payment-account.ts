import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/prisma";
import { defaultAccountId, ownedAccountId } from "@/server/tx-ledger";

type TxClient = Prisma.TransactionClient;

export async function resolvePaymentAccountId(
  userId: string,
  existingAccountId: string | null | undefined,
  body: unknown,
  client: TxClient | typeof prisma = prisma,
): Promise<{ ok: true; accountId: string | null } | { ok: false; error: "invalid" }> {
  if (body && typeof body === "object" && "accountId" in body) {
    const raw = (body as { accountId: unknown }).accountId;
    if (raw === null || raw === "" || raw === "none") return { ok: true, accountId: null };
    if (typeof raw === "string" && raw.trim()) {
      const accountId = await ownedAccountId(userId, raw.trim(), client);
      if (!accountId) return { ok: false, error: "invalid" };
      return { ok: true, accountId };
    }
    return { ok: false, error: "invalid" };
  }
  return { ok: true, accountId: existingAccountId ?? (await defaultAccountId(userId, client)) };
}
