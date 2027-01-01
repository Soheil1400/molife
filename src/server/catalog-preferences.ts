import { prisma } from "@/server/prisma";
import type { CatalogScope } from "@/model/admin";

export async function getCatalogPreferences(scope: CatalogScope) {
  return prisma.catalogPreference.findMany({
    where: { scope },
    select: { itemId: true, state: true, sortOrder: true, metadata: true },
  });
}
