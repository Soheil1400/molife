import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { parseBuyPrice } from "@/utils/asset-math";
import { isAllowedAssetType } from "@/utils/assets";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const existing = await prisma.asset.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? existing.name).trim();
  const type = String(body?.type ?? existing.type);
  const quantity = Number(body?.quantity ?? existing.quantity);
  const hasBuyPrice = body != null && Object.prototype.hasOwnProperty.call(body, "buyPrice");
  const parsedBuyPrice = hasBuyPrice ? parseBuyPrice(body.buyPrice) : existing.buyPrice;
  const buyPrice =
    type === "cash"
      ? null
      : parsedBuyPrice == null
        ? null
        : parsedBuyPrice;

  const catalog = await getMarketCatalogMap();
  if (
    !name ||
    !isAllowedAssetType(type, catalog) ||
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    Number.isNaN(parsedBuyPrice)
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const asset = await prisma.asset.update({
    where: { id },
    data: {
      name,
      type,
      quantity,
      buyPrice,
      manualValue: null,
    },
  });

  return Response.json({ asset });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const existing = await prisma.asset.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });
  await prisma.asset.delete({ where: { id } });
  return Response.json({ ok: true });
}
