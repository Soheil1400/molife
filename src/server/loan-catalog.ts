import { getCatalogPreferences } from "@/server/catalog-preferences";
import { arrangeCatalog, visibleCatalog } from "@/utils/catalog-preferences";
import { BANKS } from "@/utils/bank-brands";
import { editedBankOffers, editedCollateralCategories, editedCollateralOffers } from "@/utils/loan-catalog-edits";
import { COLLATERAL_KEYS } from "@/utils/collateral-loans";
import { prisma } from "@/server/prisma";
import { ensureMediaSeeded } from "@/server/media-catalog";
import { BANK_SEED, LOAN_OFFER_SEED } from "@/server/loan-seed-catalog";
import { mediaUrl } from "@/utils/media";
import type { BankRecord, LoanCatalogResponse, LoanOfferKind, LoanOfferRecord } from "@/model/loan";

const CATALOG_TTL_MS = 60_000;

let catalogCache: { at: number; value: LoanCatalogResponse } | null = null;
let seedPromise: Promise<void> | null = null;

function asKind(value: string): LoanOfferKind {
  if (value === "qard" || value === "murabaha" || value === "choice") return value;
  return "murabaha";
}

async function seedLoanCatalogIfEmpty() {
  await prisma.$transaction(
    async (tx) => {
      const bankCount = await tx.bank.count();
      if (bankCount === 0) {
        await tx.bank.createMany({
          data: BANK_SEED.map((bank, index) => ({
            id: bank.id,
            fa: bank.fa,
            en: bank.en,
            logo: bank.logo,
            sortOrder: index,
          })),
          skipDuplicates: true,
        });
      }

      await tx.loanOffer.createMany({
        data: LOAN_OFFER_SEED.map((offer, index) => ({
          id: offer.id,
          bankId: offer.bank,
          titleFa: offer.titleFa,
          titleEn: offer.titleEn,
          kind: offer.kind,
          rate: offer.rate,
          noteFa: offer.noteFa,
          noteEn: offer.noteEn,
          sortOrder: index,
        })),
        skipDuplicates: true,
      });
    },
    { timeout: 30_000 },
  );
}

async function ensureLoanCatalogSeeded() {
  if (!seedPromise) {
    seedPromise = seedLoanCatalogIfEmpty().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
}

function toBank(bank: { id: string; fa: string; en: string; logo: string }): BankRecord {
  return { id: bank.id, fa: bank.fa, en: bank.en, logo: mediaUrl(bank.logo) };
}

function toOffer(offer: {
  id: string;
  bankId: string;
  titleFa: string;
  titleEn: string;
  kind: string;
  rate: number;
  noteFa: string;
  noteEn: string;
}): LoanOfferRecord {
  return {
    id: offer.id,
    bank: offer.bankId,
    titleFa: offer.titleFa,
    titleEn: offer.titleEn,
    kind: asKind(offer.kind),
    rate: offer.rate,
    noteFa: offer.noteFa,
    noteEn: offer.noteEn,
  };
}

export async function getAllLoanCatalog(): Promise<LoanCatalogResponse> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) {
    return catalogCache.value;
  }

  await Promise.all([ensureLoanCatalogSeeded(), ensureMediaSeeded()]);

  const [banks, offers] = await Promise.all([
    prisma.bank.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.loanOffer.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  ]);

  const value: LoanCatalogResponse = {
    banks: banks.map(toBank),
    offers: offers.map(toOffer),
  };
  catalogCache = { at: Date.now(), value };
  return value;
}

// The public bank list covers both loan institutions and the account picker.
export function bankCatalogEntries(banks: BankRecord[]) {
  const byId = new Map(banks.map(bank => [bank.id, bank]));
  const known = BANKS.map(brand => ({
    id: brand.slug, fa: brand.fa, en: brand.en, logo: brand.logo,
    ...byId.get(brand.slug),
  }));
  const ids = new Set(known.map(bank => bank.id));
  return [...known, ...banks.filter(bank => !ids.has(bank.id))];
}

export async function getLoanCatalog(): Promise<LoanCatalogResponse> {
  const [catalog, bankPrefs, offerPrefs, categoryPrefs, collateralPrefs] = await Promise.all([
    getAllLoanCatalog(), getCatalogPreferences("bank"), getCatalogPreferences("loanOffer"),
    getCatalogPreferences("collateralCategory"), getCatalogPreferences("collateralOffer"),
  ]);
  const bankEntries = arrangeCatalog(bankCatalogEntries(catalog.banks), bank => bank.id, bankPrefs);
  const allBanks = new Map(catalog.banks.map(bank => [bank.id, bank]));
  const activeIds = new Set(bankEntries.filter(row => row.state === "visible").map(row => row.item.id));
  const banks = bankEntries.filter(row => row.state === "visible")
    .flatMap(row => allBanks.get(row.item.id) ?? []);
  const collateralOffers = visibleCatalog(editedCollateralOffers(collateralPrefs), offer => offer.id, collateralPrefs);
  return {
    banks,
    inactiveBanks: catalog.banks.filter(bank => !activeIds.has(bank.id)),
    offers: visibleCatalog(editedBankOffers(catalog.offers, offerPrefs), offer => offer.id, offerPrefs).filter(offer => activeIds.has(offer.bank)),
    accountBankSlugs: bankEntries.filter(row => row.state === "visible" && BANKS.some(brand => brand.slug === row.item.id)).map(row => row.item.id),
    collateralCategoryIds: visibleCatalog(COLLATERAL_KEYS, id => id, categoryPrefs),
    collateralOfferIds: collateralOffers.map(offer => offer.id),
    collateralCategories: editedCollateralCategories(categoryPrefs),
    collateralOffers,
  };
}

export async function getBankMap() {
  const catalog = await getAllLoanCatalog();
  return Object.fromEntries(catalog.banks.map((bank) => [bank.id, bank])) as Record<string, BankRecord>;
}

export async function isKnownBankId(id: string) {
  const catalog = await getLoanCatalog();
  return catalog.banks.some(bank => bank.id === id);
}
