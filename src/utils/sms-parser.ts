export type ParsedTxType = "expense" | "income";

export type ParsedSmsTransaction = {
  id: string;
  raw: string;
  type: ParsedTxType;
  amount: number; // Toman
  bank: string | null;
  accountHint: string | null;
  cardLastFour: string | null;
  balance: number | null; // Toman (after tx)
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
  time: string | null; // HH:MM
  title: string;
  category: string | null;
  dedupKey: string;
  selected: boolean;
};

export type TodayJalali = {
  year: number;
  month: number;
  day: number;
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[٬،]/g, ",")
    .replace(/[٫]/g, ".")
    .replace(/\u200c/g, " ");
}

const BANK_RULES: Array<{ id: string; fa: string; patterns: RegExp[] }> = [
  { id: "blubank", fa: "بلوبانک", patterns: [/(?:^|\s)بلو(?:\s|$)/i, /بلوبانک/i, /blubank/i, /پرید|نشست/] },
  { id: "resalat", fa: "بانک رسالت", patterns: [/رسالت/i, /\b\d{1,3}\.\d{5,9}\.\d{1,2}\b/] },
  { id: "melli", fa: "بانک ملی", patterns: [/بانک\s*ملی/i, /\bbmi\b/i, /بام/] },
  { id: "mellat", fa: "بانک ملت", patterns: [/بانک\s*ملت/i, /mellat/i] },
  { id: "saman", fa: "بانک سامان", patterns: [/بانک\s*سامان/i, /saman/i] },
  { id: "pasargad", fa: "بانک پاسارگاد", patterns: [/پاسارگاد/i, /ویپاد/i, /bpi/i] },
  { id: "tejarat", fa: "بانک تجارت", patterns: [/بانک\s*تجارت/i, /باجت/i] },
  { id: "saderat", fa: "بانک صادرات", patterns: [/بانک\s*صادرات/i, /سپینو/i] },
  { id: "sepah", fa: "بانک سپه", patterns: [/بانک\s*سپه/i, /امیدبانک/i] },
  { id: "parsian", fa: "بانک پارسیان", patterns: [/پارسیان/i] },
  { id: "keshavarzi", fa: "بانک کشاورزی", patterns: [/کشاورزی/i] },
  { id: "maskan", fa: "بانک مسکن", patterns: [/مسکن/i] },
  { id: "refah", fa: "بانک رفاه", patterns: [/رفاه/i] },
  { id: "shahr", fa: "بانک شهر", patterns: [/بانک\s*شهر/i] },
  { id: "sina", fa: "بانک سینا", patterns: [/سینا/i] },
  { id: "mehriran", fa: "بانک مهر ایران", patterns: [/مهر\s*ایران/i, /مهرایران/i] },
];

export function detectBank(text: string): { id: string | null; fa: string } {
  const norm = normalizeDigits(text);
  if (/\b\d{1,3}\.\d{5,9}\.\d{1,2}\b/.test(norm) || /رسالت/i.test(norm)) {
    return { id: "resalat", fa: "بانک رسالت" };
  }
  if (/(?:^|\n)\s*بلو\s*(?:\n|$)/.test(norm) || /بلوبانک|از حساب شما پرید|به حساب شما نشست/i.test(norm)) {
    return { id: "blubank", fa: "بلوبانک" };
  }
  for (const rule of BANK_RULES) {
    if (rule.patterns.some((p) => p.test(norm))) {
      return { id: rule.id, fa: rule.fa };
    }
  }
  return { id: null, fa: "حساب بانکی" };
}

function isIgnoredSms(text: string): boolean {
  const norm = normalizeDigits(text);
  return /(رمز\s*پویا|رمز\s*یکبار\s*مصرف|کد\s*تایید|کد\s*ورود|otp)/i.test(norm);
}

function parseNumericToken(raw: string): number {
  const cleaned = raw.replace(/[,_\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.abs(n) : 0;
}

function toToman(value: number, explicitlyToman: boolean): number {
  if (value <= 0) return 0;
  return explicitlyToman ? Math.round(value) : Math.round(value / 10);
}

function extractBalance(norm: string): number | null {
  const balanceMatch = norm.match(
    /(?:موجودی|مانده(?:\s*حساب)?)\s*[:\-]?\s*([0-9][0-9,]*)\s*(تومان|ریال)?/i,
  );
  if (!balanceMatch) return null;
  const raw = parseNumericToken(balanceMatch[1]);
  const unit = balanceMatch[2] ?? "";
  return toToman(raw, /تومان/.test(unit));
}

function extractAmountAndType(
  norm: string,
): { amount: number; type: ParsedTxType } | null {
  const signedLine = norm.match(/(?:^|\n)\s*([+\-])\s*([0-9][0-9,]*)\s*(تومان|ریال)?\s*(?:\n|$)/);
  if (signedLine) {
    const sign = signedLine[1];
    const value = parseNumericToken(signedLine[2]);
    const isToman = /تومان/.test(signedLine[3] ?? "");
    if (value > 0) {
      return {
        amount: toToman(value, isToman),
        type: sign === "+" ? "income" : "expense",
      };
    }
  }

  let type: ParsedTxType | null = null;
  if (/(برداشت|خرید|پرداخت|انتقال\s*از|کسر|پرید|قسط|هزینه|انتقال\s*وجه\s*از)/i.test(norm)) {
    type = "expense";
  } else if (/(واریز|دریافت|نشست|سود\s*سپرده|حقوق|برگشت|انتقال\s*به)/i.test(norm)) {
    type = "income";
  }

  const withoutBalance = norm.replace(
    /(?:موجودی|مانده(?:\s*حساب)?)\s*[:\-]?\s*[0-9][0-9,]*\s*(?:تومان|ریال)?/gi,
    " ",
  );

  const unitMatch = withoutBalance.match(/([0-9][0-9,]*)\s*(تومان|ریال)/);
  if (unitMatch) {
    const value = parseNumericToken(unitMatch[1]);
    if (value > 0) {
      return {
        amount: toToman(value, unitMatch[2] === "تومان"),
        type: type ?? "expense",
      };
    }
  }

  const labelMatch = withoutBalance.match(
    /(?:مبلغ|برداشت|واریز|خرید|پرداخت)\s*[:\-]?\s*([+\-])?\s*([0-9][0-9,]{2,})/,
  );
  if (labelMatch) {
    const value = parseNumericToken(labelMatch[2]);
    if (value > 0) {
      const inferred =
        labelMatch[1] === "+"
          ? "income"
          : labelMatch[1] === "-"
            ? "expense"
            : type ?? "expense";
      return { amount: toToman(value, false), type: inferred };
    }
  }

  return null;
}

function extractDateAndTime(
  norm: string,
  today: TodayJalali,
): { year: number; month: number; day: number; time: string | null } {
  const timeMatch = norm.match(/(?:^|[^\d])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/);
  const time = timeMatch ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}` : null;

  const fullDate = norm.match(/(?:^|[^\d])(14\d{2})[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?!\d)/);
  if (fullDate) {
    return {
      year: Number(fullDate[1]),
      month: Number(fullDate[2]),
      day: Number(fullDate[3]),
      time,
    };
  }

  const shortDate = norm.match(/(?:^|[\s\n])(0?[1-9]|1[0-2])[\/.\-](0?[1-9]|[12]\d|3[01])(?:[_\s]|$)/);
  if (shortDate) {
    return {
      year: today.year,
      month: Number(shortDate[1]),
      day: Number(shortDate[2]),
      time,
    };
  }

  return { year: today.year, month: today.month, day: today.day, time };
}

function extractCardLastFour(norm: string): string | null {
  const cardMatch = norm.match(/کارت\s*[:\-]?\s*[0-9*xX\-]{4,19}?(\d{4})\b/);
  return cardMatch ? cardMatch[1] : null;
}

function extractAccountHint(norm: string): string | null {
  const resalatMatch = norm.match(/\b(\d{1,3}\.\d{5,9}\.\d{1,2})\b/);
  if (resalatMatch) return resalatMatch[1];
  const accMatch = norm.match(/حساب\s*[:\-]?\s*([0-9.\-]{5,})/);
  return accMatch ? accMatch[1] : null;
}

function isBlockStart(line: string): boolean {
  const norm = normalizeDigits(line).trim();
  if (!norm) return false;
  if (/^(بلو|بانک\s+\S+|رسالت|ویپاد|سپینو|باجت|امیدبانک)$/i.test(norm)) return true;
  if (/^\d{1,3}\.\d{5,9}\.\d{1,2}$/.test(norm)) return true;
  return false;
}

export function splitSmsMessages(input: string): string[] {
  const normalized = input.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const blocks: string[] = [];
  for (const para of paragraphs) {
    const lines = para.split("\n");
    let current: string[] = [];
    for (const line of lines) {
      if (current.length >= 2 && isBlockStart(line)) {
        blocks.push(current.join("\n").trim());
        current = [line];
      } else {
        current.push(line);
      }
    }
    if (current.length > 0) blocks.push(current.join("\n").trim());
  }

  return blocks;
}

export function parseSingleSms(
  raw: string,
  today: TodayJalali,
  index = 0,
): ParsedSmsTransaction | null {
  const trimmed = raw.trim();
  if (!trimmed || isIgnoredSms(trimmed)) return null;

  const norm = normalizeDigits(trimmed);
  const amountInfo = extractAmountAndType(norm);
  if (!amountInfo || amountInfo.amount <= 0) return null;

  const bank = detectBank(norm);
  const dt = extractDateAndTime(norm, today);
  const balance = extractBalance(norm);
  const cardLastFour = extractCardLastFour(norm);
  const accountHint = extractAccountHint(norm);
  const dedupKey = `${bank.id ?? "unknown"}-${amountInfo.type}-${amountInfo.amount}-${dt.year}-${dt.month}-${dt.day}-${dt.time ?? ""}`;

  return {
    id: `sms-${index}-${dedupKey}`,
    raw: trimmed,
    type: amountInfo.type,
    amount: amountInfo.amount,
    bank: bank.id,
    accountHint,
    cardLastFour,
    balance,
    jalaliYear: dt.year,
    jalaliMonth: dt.month,
    jalaliDay: dt.day,
    time: dt.time,
    title: "",
    category: amountInfo.type === "income" ? "salary" : "daily",
    dedupKey,
    selected: true,
  };
}

export function parseSmsBatch(input: string, today: TodayJalali): ParsedSmsTransaction[] {
  const blocks = splitSmsMessages(input);
  const results: ParsedSmsTransaction[] = [];
  const seen = new Set<string>();

  blocks.forEach((block, index) => {
    const parsed = parseSingleSms(block, today, index);
    if (!parsed) return;
    if (seen.has(parsed.dedupKey)) return;
    seen.add(parsed.dedupKey);
    results.push(parsed);
  });

  return results;
}

export function latestBalanceByBank(
  items: ParsedSmsTransaction[],
): Array<{ bank: string; balance: number }> {
  const map = new Map<string, { score: number; balance: number }>();
  for (const item of items) {
    if (!item.selected || !item.bank || item.balance === null) continue;
    const [hh = "0", mm = "0"] = (item.time ?? "00:00").split(":");
    const score =
      item.jalaliYear * 100_000_000 +
      item.jalaliMonth * 1_000_000 +
      item.jalaliDay * 10_000 +
      Number(hh) * 100 +
      Number(mm);
    const prev = map.get(item.bank);
    if (!prev || score >= prev.score) {
      map.set(item.bank, { score, balance: item.balance });
    }
  }
  return Array.from(map.entries()).map(([bank, data]) => ({
    bank,
    balance: data.balance,
  }));
}
