import type { Locale } from "@/model/constants";
import { formatBankBalance } from "@/utils/bank-accounts";
import { formatGrouped } from "@/utils/format";

const FA_ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const FA_TEENS = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"];
const FA_TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const FA_HUNDREDS = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
const FA_SCALES = ["", "هزار", "میلیون", "میلیارد", "هزار میلیارد", "میلیون میلیارد"];

const EN_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const EN_TEENS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const EN_SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion"];

function chunkToFa(value: number) {
  const hundred = Math.floor(value / 100);
  const rest = value % 100;
  const parts: string[] = [];
  if (hundred) parts.push(FA_HUNDREDS[hundred]);
  if (rest >= 10 && rest < 20) parts.push(FA_TEENS[rest - 10]);
  else {
    const ten = Math.floor(rest / 10);
    const one = rest % 10;
    if (ten) parts.push(FA_TENS[ten]);
    if (one) parts.push(FA_ONES[one]);
  }
  return parts.join(" و ");
}

function chunkToEn(value: number) {
  const hundred = Math.floor(value / 100);
  const rest = value % 100;
  const parts: string[] = [];
  if (hundred) parts.push(`${EN_ONES[hundred]} hundred`);
  if (rest >= 10 && rest < 20) parts.push(EN_TEENS[rest - 10]);
  else {
    const ten = Math.floor(rest / 10);
    const one = rest % 10;
    if (ten && one) parts.push(`${EN_TENS[ten]}-${EN_ONES[one]}`);
    else if (ten) parts.push(EN_TENS[ten]);
    else if (one) parts.push(EN_ONES[one]);
  }
  return parts.join(" ");
}

export function amountInWords(digits: string, locale: Locale) {
  const normalized = digits.replace(/^0+(?=\d)/, "") || "0";
  if (normalized === "0") return locale === "fa" ? "صفر" : "zero";
  const chunks: number[] = [];
  for (let index = normalized.length; index > 0; index -= 3) {
    chunks.push(Number(normalized.slice(Math.max(0, index - 3), index)));
  }
  if (chunks.length > FA_SCALES.length) return formatGrouped(Number(normalized), locale);
  const parts: string[] = [];
  for (let index = chunks.length - 1; index >= 0; index -= 1) {
    const chunk = chunks[index];
    if (!chunk) continue;
    const words = locale === "fa" ? chunkToFa(chunk) : chunkToEn(chunk);
    const scale = locale === "fa" ? FA_SCALES[index] : EN_SCALES[index];
    parts.push(scale ? `${words} ${scale}` : words);
  }
  return parts.join(locale === "fa" ? " و " : ", ");
}

export function tomanAmountHint(digits: string, locale: Locale) {
  if (!digits) return "";
  const words = amountInWords(digits, locale);
  const rial = `${BigInt(digits) * BigInt(10)}`;
  if (locale === "fa") {
    return `${words} تومان · معادل ${formatBankBalance(rial, "fa")} ریال`;
  }
  return `${words} toman · ${formatBankBalance(rial, "en")} rial`;
}
