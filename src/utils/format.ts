const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toLatinDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(AR_DIGITS.indexOf(digit)));
}

export function parseAmount(value: string) {
  const digits = toLatinDigits(value).replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number(digits);
}

export function parseDecimal(value: string) {
  const normalized = toLatinDigits(value)
    .replace(/[٫,]/g, ".")
    .replace(/[^\d.]/g, "");
  if (!normalized) return 0;
  return Number(normalized);
}

export function formatGrouped(value: number, locale: "fa" | "en", fractionDigits = 0) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatPlainNumber(value: number, locale: "fa" | "en") {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    useGrouping: false,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatToman(value: number, locale: "fa" | "en") {
  const amount = formatGrouped(Math.round(value), locale, 0);
  return locale === "fa" ? `${amount} تومان` : `${amount} Toman`;
}

export function formatInputAmount(value: string, locale: "fa" | "en") {
  const amount = parseAmount(value);
  if (!amount && !toLatinDigits(value).replace(/[^\d]/g, "")) return "";
  return formatGrouped(amount, locale, 0);
}

export function toLocaleDigits(value: string, locale: "fa" | "en") {
  const latin = toLatinDigits(value);
  if (locale !== "fa") return latin;
  return latin.replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
}

export function formatInputDecimal(value: string, locale: "fa" | "en") {
  const latin = toLatinDigits(value).replace(/[٫,]/g, ".").replace(/[^\d.]/g, "");
  const firstDot = latin.indexOf(".");
  const normalized =
    firstDot === -1
      ? latin
      : `${latin.slice(0, firstDot)}.${latin.slice(firstDot + 1).replace(/\./g, "")}`;
  return toLocaleDigits(normalized, locale);
}

export function formatQuantity(value: number, locale: "fa" | "en") {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: 8,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, locale: "fa" | "en") {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatGrouped(value, locale, 2)}%`;
}

export function formatMarketPrice(
  value: number,
  unit: "toman" | "usd" | "percent" | "point",
  locale: "fa" | "en",
  tomanDigits?: number,
) {
  if (unit === "percent") return `${formatGrouped(value, locale, 3)}%`;
  if (unit === "toman") {
    if (tomanDigits && tomanDigits > 0) {
      const amount = formatGrouped(value, locale, tomanDigits);
      return locale === "fa" ? `${amount} تومان` : `${amount} Toman`;
    }
    return formatToman(value, locale);
  }
  if (unit === "point") return formatGrouped(value, locale, 2);
  const digits =
    value >= 100 ? 2 : value >= 1 ? 2 : value >= 0.01 ? 4 : value >= 0.0001 ? 6 : 8;
  return `$${formatGrouped(value, locale, digits)}`;
}


// Keeps an in-progress decimal fraction intact while grouping the integer part.
export function formatGroupedDecimalInput(value: string, locale: "fa" | "en") {
  const clean = toLatinDigits(value).replace(/[٬,\s]/g, "").replace(/٫/g, ".").replace(/[^\d.]/g, "");
  const [whole, ...fraction] = clean.split(".");
  const separator = locale === "fa" ? "٬" : ",";
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return toLocaleDigits(grouped + (fraction.length ? (locale === "fa" ? "٫" : ".") + fraction.join("") : ""), locale);
}
