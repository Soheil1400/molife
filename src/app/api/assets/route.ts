import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { getMarketCatalog, getMarketCatalogMap } from "@/server/market-catalog";
import { assetBuyCurrency, assetValuationInToman, costAssetInToman, parseBuyPrice } from "@/utils/asset-math";
import {
  catalogItemForAsset,
  isAllowedAssetType,
  quoteIdsForAssets,
} from "@/utils/assets";
import {
  getMarketQuotes,
  quoteMap,
} from "@/server/markets";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [assets, catalog] = await Promise.all([
    prisma.asset.findMany({
      where: { userId: user.userId, type: { not: "other" } },
      orderBy: { createdAt: "desc" },
    }),
    getMarketCatalogMap(),
  ]);
  const quotes = await getMarketQuotes(quoteIdsForAssets(assets.map((asset) => asset.type)));
  const map = quoteMap(quotes);

  return Response.json(
    {
      quotes,
      assets: assets.map((asset) => {
        const item = catalogItemForAsset(asset.type, catalog);
        const unit = item?.unit ?? (asset.type === "gold_global" ? "usd" : null);
        const valuation = assetValuationInToman(asset.type, asset.quantity, map, asset.manualValue);
        const liveValue = Math.round(valuation.value);
        const costValueRaw = costAssetInToman(
          asset.type,
          asset.quantity,
          asset.buyPrice,
          map,
          unit,
        );
        const costValue = costValueRaw == null ? null : Math.round(costValueRaw);
        return {
          ...asset,
          liveValue,
          priceUnavailable: valuation.priceUnavailable,
          costValue,
          pnl: valuation.priceUnavailable || costValue == null ? null : liveValue - costValue,
          buyCurrency: assetBuyCurrency(asset.type, unit),
        };
      }),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const type = String(body?.type ?? "");
  const name = String(body?.name ?? type).trim() || type;
  const quantity = Number(body?.quantity);
  const parsedBuyPrice = parseBuyPrice(body?.buyPrice);
  const buyPrice =
    type === "cash" || parsedBuyPrice == null
      ? null
      : parsedBuyPrice;
  const catalog = Object.fromEntries((await getMarketCatalog()).items.map(item => [item.id, item]));

  if (
    !isAllowedAssetType(type, catalog) ||
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    Number.isNaN(parsedBuyPrice)
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const asset = await prisma.asset.create({
    data: {
      userId: user.userId,
      name,
      type,
      quantity,
      buyPrice,
      manualValue: null,
    },
  });

  return Response.json({ asset });
}

export async function DELETE(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const type = new URL(request.url).searchParams.get("type") ?? "";
  const catalog = await getMarketCatalogMap();
  if (!isAllowedAssetType(type, catalog)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  await prisma.asset.deleteMany({
    where: { userId: user.userId, type },
  });

  return Response.json({ ok: true });
}
