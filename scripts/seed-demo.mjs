const BASE = "http://localhost:3000";

async function request(path, { method = "GET", body, cookie } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${method} ${path} failed: ${response.status} ${JSON.stringify(data)}`);
  }
  return { data, cookies: response.headers.getSetCookie?.() ?? [] };
}

function cookieHeader(setCookies) {
  return setCookies.map((item) => item.split(";")[0]).join("; ");
}

const transactions = [];

function addTx(type, name, amount, category, year, month, day, quantity = 1) {
  transactions.push({ type, name, amount, category, year, month, day, quantity });
}

const monthPlans = [
  { year: 1404, month: 10 },
  { year: 1404, month: 11 },
  { year: 1404, month: 12 },
  { year: 1405, month: 1 },
  { year: 1405, month: 2 },
  { year: 1405, month: 3 },
  { year: 1405, month: 4 },
  { year: 1405, month: 5 },
  { year: 1405, month: 6 },
  { year: 1405, month: 7 },
  { year: 1405, month: 8 },
  { year: 1405, month: 9 },
];

for (const { year, month } of monthPlans) {
  const salary = 24000000 + month * 180000;
  addTx("income", `حقوق ${month}`, salary, "salary", year, month, 1);
  addTx("expense", "خرید سوپرمارکت", 980000 + month * 35000, "daily", year, month, 3, 1);
  addTx("expense", "میوه و نان", 420000 + month * 12000, "daily", year, month, 11);
  addTx("expense", "قبض برق و گاز", 610000 + month * 18000, "bills", year, month, 5);
  addTx("expense", "شارژ ساختمان", 450000, "bills", year, month, 6);
  addTx("expense", "ناهار کاری", 280000 + month * 8000, "cafe", year, month, 8);
  addTx("expense", "کافه عصر", 165000, "cafe", year, month, 18);
  addTx("expense", "قسط وام", 3500000, "installment", year, month, 10);
  addTx("expense", "اسنپ و مترو", 390000 + month * 9000, "transport", year, month, 4);
  addTx("expense", "بنزین", 520000, "transport", year, month, 16);
  addTx("expense", "سینما", 240000, "fun", year, month, 21);

  if (month % 2 === 0) {
    addTx("income", "پروژه فریلنس", 4200000 + month * 90000, "freelance", year, month, 14);
    addTx("expense", "خرید لباس", 870000, "clothing", year, month, 19);
  }
  if (month % 3 === 0) {
    addTx("income", "سود سپرده", 780000, "investment", year, month, 28);
    addTx("expense", "خرید وسیله خانه", 1450000, "goods", year, month, 22);
  }
  if ([1, 7, 9].includes(month) || (year === 1404 && month === 10)) {
    addTx("expense", "شهریه دانشگاه", 2800000, "university", year, month, 12);
  }
}

addTx("income", "عیدی نوروز", 5000000, "gift", 1405, 1, 2);
addTx("income", "هدیه تولد", 1500000, "gift", 1405, 6, 15);
addTx("income", "فروش وسایل قدیمی", 920000, "other", 1405, 4, 20);
addTx("income", "پاداش پروژه", 3000000, "freelance", 1405, 9, 17);
addTx("expense", "خرید کفش", 1680000, "clothing", 1405, 9, 9);
addTx("expense", "کنسرت", 750000, "fun", 1405, 9, 20);
addTx("expense", "لپ‌تاپ دست دوم", 18500000, "goods", 1405, 8, 7);
addTx("expense", "شام خانوادگی", 890000, "cafe", 1405, 9, 25);

const assets = [
  { type: "cash", name: "cash", quantity: 8500000 },
  { type: "usdt", name: "usdt", quantity: 250 },
  { type: "gold18", name: "gold18", quantity: 12.5 },
  { type: "gold_global", name: "gold_global", quantity: 0.4 },
  { type: "btc", name: "btc", quantity: 0.035 },
  { type: "eth", name: "eth", quantity: 0.8 },
  { type: "nvda", name: "nvda", quantity: 6 },
  { type: "ant", name: "ant", quantity: 4 },
  { type: "googl", name: "googl", quantity: 3 },
];

const login = await request("/api/auth/login", {
  method: "POST",
  body: { email: "test@example.com", password: "secret12" },
});
const cookie = cookieHeader(login.cookies);
if (!cookie) throw new Error("Login cookie missing");

const existingTx = await request("/api/transactions", { cookie });
for (const tx of existingTx.data.transactions ?? []) {
  await request(`/api/transactions/${tx.id}`, { method: "DELETE", cookie });
}

const existingAssets = await request("/api/assets", { cookie });
for (const asset of existingAssets.data.assets ?? []) {
  await request(`/api/assets/${asset.id}`, { method: "DELETE", cookie });
}

for (const tx of transactions) {
  await request("/api/transactions", { method: "POST", cookie, body: tx });
}

for (const asset of assets) {
  await request("/api/assets", { method: "POST", cookie, body: asset });
}

await request("/api/profile", {
  method: "PATCH",
  cookie,
  body: {
    firstName: "آریا",
    lastName: "محمدی",
    job: "طراح محصول",
    age: 28,
    goalTitle: "",
    goalAmount: 4000000000,
  },
});

const stats = await request("/api/stats?year=1405", { cookie });
const assetsAfter = await request("/api/assets", { cookie });
const home = await request("/api/transactions?year=1405&month=9", { cookie });

console.log(
  JSON.stringify(
    {
      transactions: transactions.length,
      assets: assetsAfter.data.assets?.length ?? 0,
      yearIncome: stats.data.income,
      yearExpense: stats.data.expense,
      azarCount: home.data.transactions?.length ?? 0,
      categories: Object.keys(stats.data.categories ?? {}),
      incomeCategories: Object.keys(stats.data.incomeCategories ?? {}),
      assetTypes: (assetsAfter.data.assets ?? []).map((item) => item.type),
    },
    null,
    2,
  ),
);
