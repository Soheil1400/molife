import type { Locale } from "@/model/constants";

export type BankTextColor = "light" | "dark";

export type BankBrand = {
  slug: string;
  fa: string;
  en: string;
  logo: string | null;
  cardGradient: string;
  textColor: BankTextColor;
};

function channel(value: number) {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(first: number, second: number) {
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function bankTextColor(from: string, to: string): BankTextColor {
  const background = (luminance(from) + luminance(to)) / 2;
  return contrastRatio(background, 0) >= contrastRatio(background, 1) ? "dark" : "light";
}

function brand(
  slug: string,
  fa: string,
  en: string,
  from: string,
  to: string,
  logo: string | null = `/brands/banks/${slug}.png`,
): BankBrand {
  return {
    slug,
    fa,
    en,
    logo,
    cardGradient: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
    textColor: bankTextColor(from, to),
  };
}

export const CASH_BANK_SLUG = "cash";

export const BANKS: BankBrand[] = [
  brand("blubank", "بلوبانک", "Blu Bank", "#1d4ed8", "#3b82f6"),
  brand("melli", "بانک ملی", "Bank Melli", "#1e3a5f", "#c6a15b"),
  brand("mellat", "بانک ملت", "Bank Mellat", "#c8102e", "#8f1024"),
  brand("tejarat", "بانک تجارت", "Bank Tejarat", "#0b3d91", "#1d6fd8"),
  brand("saderat", "بانک صادرات", "Bank Saderat", "#1b4f9c", "#0d2d5c"),
  brand("sepah", "بانک سپه", "Bank Sepah", "#0f4c3a", "#1f7a4d"),
  brand("keshavarzi", "بانک کشاورزی", "Bank Keshavarzi", "#2e7d32", "#1b5e20"),
  brand("maskan", "بانک مسکن", "Bank Maskan", "#e65100", "#bf360c"),
  brand("refah", "بانک رفاه", "Bank Refah", "#1565c0", "#0d47a1"),
  brand("sanatmadan", "بانک صنعت و معدن", "Bank of Industry and Mine", "#37474f", "#263238"),
  brand("tosesaderat", "بانک توسعه صادرات", "Export Development Bank", "#00695c", "#004d40"),
  brand("tosetaavon", "بانک توسعه تعاون", "Tose'e Ta'avon Bank", "#00838f", "#006064"),
  brand("post", "پست بانک", "Post Bank", "#f9a825", "#f57f17"),
  brand("parsian", "بانک پارسیان", "Bank Parsian", "#b71c1c", "#7f0000"),
  brand("pasargad", "بانک پاسارگاد", "Bank Pasargad", "#d4a017", "#b8860b"),
  brand("saman", "بانک سامان", "Bank Saman", "#0284c7", "#0369a1"),
  brand("eghtesadnovin", "بانک اقتصاد نوین", "EN Bank", "#6a1b9a", "#4a148c"),
  brand("karafarin", "بانک کارآفرین", "Karafarin Bank", "#00695c", "#004d40"),
  brand("sina", "بانک سینا", "Sina Bank", "#283593", "#1a237e"),
  brand("shahr", "بانک شهر", "Shahr Bank", "#c62828", "#8e0000"),
  brand("dey", "بانک دی", "Dey Bank", "#0277bd", "#01579b"),
  brand("sarmayeh", "بانک سرمایه", "Sarmayeh Bank", "#4527a0", "#311b92"),
  brand("gardeshgari", "بانک گردشگری", "Tourism Bank", "#00838f", "#006064"),
  brand("iranzamin", "بانک ایران زمین", "Iran Zamin Bank", "#2e7d32", "#1b5e20"),
  brand("khavarmianeh", "بانک خاورمیانه", "Middle East Bank", "#0d47a1", "#1565c0"),
  brand("mehriran", "بانک مهر ایران", "Mehr Iran Bank", "#2e7d32", "#558b2f"),
  brand("resalat", "بانک رسالت", "Resalat Bank", "#00695c", "#004d40"),
  brand("melal", "موسسه ملل", "Melal Credit Institution", "#5d4037", "#3e2723"),
  brand("ivbb", "بانک ایران و ونزوئلا", "Iran-Venezuela Bank", "#1565c0", "#0d47a1"),
  brand(CASH_BANK_SLUG, "سایر / کیف پول نقدی", "Other / cash wallet", "#3f4a3c", "#232a22", null),
];

const banksBySlug = new Map(BANKS.map((bank) => [bank.slug, bank]));

export function bankBrand(slug: string | null | undefined) {
  return banksBySlug.get(slug ?? "") ?? banksBySlug.get(CASH_BANK_SLUG)!;
}

export function bankBrandLabel(slug: string, locale: Locale) {
  const bank = bankBrand(slug);
  return locale === "fa" ? bank.fa : bank.en;
}

export function isBankSlug(slug: string) {
  return banksBySlug.has(slug);
}
