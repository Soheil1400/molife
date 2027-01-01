import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const connectionString =
    process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function isCurrentClient(client: PrismaClient | undefined) {
  return Boolean(
    client?.debt &&
      client.transactionCategory &&
      client.pushSubscription &&
      client.priceAlert &&
      client.notificationDelivery &&
      client.bankAccount &&
      client.offlineTransactionReceipt &&
      client.catalogPreference &&
      client.adminAuditLog &&
      "sessionVersion" in (client.user?.fields ?? {}) &&
      "accountId" in (client.transaction?.fields ?? {}) &&
      "installmentPaidAt" in (client.transaction?.fields ?? {}),
  );
}

const cached = globalForPrisma.prisma;
if (cached && !isCurrentClient(cached)) {
  void cached.$disconnect();
}

export const prisma = cached && isCurrentClient(cached) ? cached : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
