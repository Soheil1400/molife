import { getCatalogPreferences } from "@/server/catalog-preferences";
import { arrangeCatalog } from "@/utils/catalog-preferences";
import { prisma } from "@/server/prisma";
import { ensureMediaSeeded } from "@/server/media-catalog";
import { MARKET_CATALOG, MARKET_CATEGORIES } from "@/server/market-seed-catalog";
import { onlineGoldPlatform } from "@/utils/online-gold-platforms";
import { onlineSilverPlatform } from "@/utils/online-silver-platforms";
import { marketDescription } from "@/utils/market-descriptions";
import { mediaUrl } from "@/utils/media";
import type {
  MarketCatalogItem,
  MarketCatalogResponse,
  MarketCategoryId,
  MarketUnit,
} from "@/model/market";

const CATALOG_TTL_MS = 60_000;

let catalogCache: { at: number; value: MarketCatalogResponse } | null = null;
let seedPromise: Promise<void> | null = null;

function asUnit(value: string): MarketUnit {
  if (value === "toman" || value === "usd" || value === "percent" || value === "point") {
    return value;
  }
  return "toman";
}

function asCategoryId(value: string): MarketCategoryId {
  return value as MarketCategoryId;
}

async function seedMarketCatalogIfEmpty() {
  const existing = await prisma.marketItem.count();
  if (existing > 0) {
    // Existing installations already have a seeded catalog; add missing categories and symbols in place.
    await prisma.$transaction(async (tx) => {
      await tx.marketCategory.createMany({
        data: MARKET_CATEGORIES.map((category, index) => ({
          id: category.id, fa: category.fa, en: category.en, sortOrder: index,
        })),
        skipDuplicates: true,
      });
      const known = new Set((await tx.marketItem.findMany({ select: { id: true } })).map((item) => item.id));
      const missing = MARKET_CATALOG.filter((item) => !known.has(item.id));
      if (missing.length === 0) return;
      await tx.marketItem.createMany({
        data: missing.map((item) => ({
          id: item.id, categoryId: item.category, fa: item.fa, en: item.en, unit: item.unit,
          logo: item.logo, keywords: item.keywords ?? null, descriptionFa: marketDescription(item.id, "fa"),
          descriptionEn: marketDescription(item.id, "en"), sortOrder: MARKET_CATALOG.indexOf(item),
        })),
        skipDuplicates: true,
      });
    });
    return;
  }

  await prisma.$transaction(async (tx) => {
    const again = await tx.marketItem.count();
    if (again > 0) return;

    await tx.marketCategory.createMany({
      data: MARKET_CATEGORIES.map((category, index) => ({
        id: category.id,
        fa: category.fa,
        en: category.en,
        sortOrder: index,
      })),
      skipDuplicates: true,
    });

    await tx.marketItem.createMany({
      data: MARKET_CATALOG.map((item, index) => ({
        id: item.id,
        categoryId: item.category,
        fa: item.fa,
        en: item.en,
        unit: item.unit,
        logo: item.logo,
        keywords: item.keywords ?? null,
        descriptionFa: marketDescription(item.id, "fa"),
        descriptionEn: marketDescription(item.id, "en"),
        sortOrder: index,
      })),
    });
  }, { timeout: 30_000 });
}

async function ensureMarketCatalogSeeded() {
  if (!seedPromise) {
    seedPromise = seedMarketCatalogIfEmpty().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
}

function toCatalogItem(item: {
  id: string;
  categoryId: string;
  fa: string;
  en: string;
  unit: string;
  logo: string;
  keywords: string | null;
  descriptionFa: string;
  descriptionEn: string;
}): MarketCatalogItem {
  const platform = onlineGoldPlatform(item.id) ?? onlineSilverPlatform(item.id);
  return {
    id: item.id,
    category: asCategoryId(item.categoryId),
    fa: item.fa,
    en: item.en,
    unit: asUnit(item.unit),
    logo: mediaUrl(item.logo),
    keywords: item.keywords ?? undefined,
    descriptionFa: platform?.fa.join("\n") ?? item.descriptionFa,
    descriptionEn: platform?.en.join("\n") ?? item.descriptionEn,
  };
}

export async function getAllMarketCatalog(): Promise<MarketCatalogResponse> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) {
    return catalogCache.value;
  }

  await Promise.all([ensureMarketCatalogSeeded(), ensureMediaSeeded()]);

  const [categories, items] = await Promise.all([
    prisma.marketCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.marketItem.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  ]);

  const value: MarketCatalogResponse = {
    categories: categories.map((category) => ({
      id: asCategoryId(category.id),
      fa: category.fa,
      en: category.en,
    })),
    items: items.map(toCatalogItem),
  };
  catalogCache = { at: Date.now(), value };
  return value;
}

// Do not cache visibility policy in the per-instance raw catalog cache.
export async function getMarketCatalog(): Promise<MarketCatalogResponse> {
  const [catalog, categoryPrefs, itemPrefs] = await Promise.all([
    getAllMarketCatalog(), getCatalogPreferences("marketCategory"), getCatalogPreferences("marketItem"),
  ]);
  const categories = arrangeCatalog(catalog.categories, item => item.id, categoryPrefs);
  const items = arrangeCatalog(catalog.items, item => item.id, itemPrefs);
  const active = categories.filter(row => row.state === "visible").map(row => row.item);
  const activeIds = new Set(active.map(item => item.id));
  const isVisible = (row: typeof items[number]) => row.state === "visible" && activeIds.has(row.item.category);
  return {
    categories: active,
    items: items.filter(isVisible).map(row => row.item),
    inactiveCategories: categories.filter(row => row.state !== "visible").map(row => row.item),
    inactiveItems: items.filter(row => !isVisible(row)).map(row => row.item),
    categoryOrderCustomized: categoryPrefs.some(pref => pref.sortOrder !== null),
    itemOrderCustomized: itemPrefs.some(pref => pref.sortOrder !== null),
  };
}

// Internal quotes and existing portfolios must retain access to archived symbol metadata.
export async function getMarketCatalogMap() {
  const catalog = await getAllMarketCatalog();
  return Object.fromEntries(catalog.items.map((item) => [item.id, item])) as Record<
    string,
    MarketCatalogItem
  >;
}

export async function isKnownMarketId(id: string) {
  const items = await getMarketCatalogMap();
  return Boolean(items[id]);
}
