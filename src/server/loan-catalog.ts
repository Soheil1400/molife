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
  const existing = await prisma.bank.count();
  if (existing > 0) return;

  await prisma.$transaction(
    async (tx) => {
      const again = await tx.bank.count();
      if (again > 0) return;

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

export async function getLoanCatalog(): Promise<LoanCatalogResponse> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) {
    return catalogCache.value;
  }

  await Promise.all([ensureLoanCatalogSeeded(), ensureMediaSeeded()]);

  const [banks, offers] = await Promise.all([
    prisma.bank.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.loanOffer.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const value: LoanCatalogResponse = {
    banks: banks.map(toBank),
    offers: offers.map(toOffer),
  };
  catalogCache = { at: Date.now(), value };
  return value;
}

export async function getBankMap() {
  const catalog = await getLoanCatalog();
  return Object.fromEntries(catalog.banks.map((bank) => [bank.id, bank])) as Record<string, BankRecord>;
}

export async function isKnownBankId(id: string) {
  const banks = await getBankMap();
  return Boolean(banks[id]);
}
