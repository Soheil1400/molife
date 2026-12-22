import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { ASSET_TYPES } from "@/utils/constants";
import { assetBuyCurrency, costAssetInToman, parseBuyPrice } from "@/utils/asset-math";
import {
  getMarketQuotes,
  quoteMap,
  valueAssetInToman,
} from "@/server/markets";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [assets, quotes] = await Promise.all([
    prisma.asset.findMany({
      where: { userId: user.userId, type: { not: "other" } },
      orderBy: { createdAt: "desc" },
    }),
    getMarketQuotes(),
  ]);
  const map = quoteMap(quotes);

  return Response.json(
    {
      quotes,
      assets: assets.map((asset) => {
        const liveValue = Math.round(
          valueAssetInToman(asset.type, asset.quantity, map, asset.manualValue),
        );
        const costValueRaw = costAssetInToman(
          asset.type,
          asset.quantity,
          asset.buyPrice,
          map,
        );
        const costValue = costValueRaw == null ? null : Math.round(costValueRaw);
        return {
          ...asset,
          liveValue,
          costValue,
          pnl: costValue == null ? null : liveValue - costValue,
          buyCurrency: assetBuyCurrency(asset.type),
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

  if (
    !ASSET_TYPES.includes(type as never) ||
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
  if (!ASSET_TYPES.includes(type as never)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  await prisma.asset.deleteMany({
    where: { userId: user.userId, type },
  });

  return Response.json({ ok: true });
}
