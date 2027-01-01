export type TransactionType = "expense" | "income";

export const TRANSACTION_CATEGORY_COLORS = [
  ["#f87171", "قرمز", "Red"],
  ["#fb923c", "نارنجی", "Orange"],
  ["#facc15", "زرد", "Yellow"],
  ["#84cc16", "سبز لیمویی", "Lime"],
  ["#34d399", "سبز زمردی", "Emerald"],
  ["#2dd4bf", "فیروزه‌ای", "Teal"],
  ["#38bdf8", "آبی آسمانی", "Sky blue"],
  ["#818cf8", "نیلی", "Indigo"],
  ["#c084fc", "بنفش", "Violet"],
  ["#f472b6", "صورتی", "Pink"],
] as const;

export const TRANSACTION_CATEGORY_ICONS = [
  ["wallet", "کیف پول", "Wallet"],
  ["basket", "سبد خرید", "Shopping basket"],
  ["house", "خانه", "Home"],
  ["heart", "سلامت", "Health"],
  ["coffee", "کافه", "Coffee"],
  ["bus", "حمل‌ونقل", "Transport"],
  ["car", "خودرو", "Car"],
  ["plane", "سفر", "Travel"],
  ["graduation", "آموزش", "Education"],
  ["briefcase", "کار", "Work"],
  ["gift", "هدیه", "Gift"],
  ["landmark", "بانک", "Bank"],
  ["coins", "سرمایه", "Investment"],
  ["shirt", "پوشاک", "Clothing"],
  ["film", "سرگرمی", "Entertainment"],
  ["phone", "اشتراک و موبایل", "Subscriptions"],
  ["shield", "بیمه", "Insurance"],
  ["utility", "قبض", "Utilities"],
  ["food", "غذا", "Food"],
  ["hands", "قرض و کمک", "Loans and contributions"],
] as const;

export type TransactionCategoryIcon = (typeof TRANSACTION_CATEGORY_ICONS)[number][0];

// Additional icon identifiers for admin-managed global categories only.
export const GLOBAL_TRANSACTION_CATEGORY_ICONS = [
  ...TRANSACTION_CATEGORY_ICONS,
  ["cart", "سبد خرید فروشگاه", "Shopping cart"],
  ["shoppingBag", "خرید روزمره", "Shopping bag"],
  ["sparkles", "زیبایی", "Beauty"],
  ["charity", "نیکوکاری", "Charity"],
  ["salary", "حقوق", "Salary"],
  ["banknote", "وجه نقد", "Cash"],
  ["creditCard", "کارت بانکی", "Credit card"],
  ["receipt", "رسید", "Receipt"],
  ["piggyBank", "پس‌انداز", "Savings"],
  ["percent", "درصد", "Percentage"],
  ["building", "ساختمان", "Building"],
  ["key", "اجاره", "Rent"],
  ["fridge", "لوازم خانگی", "Appliances"],
  ["laundry", "لباسشویی", "Laundry"],
  ["bath", "حمام", "Bath"],
  ["pet", "حیوان خانگی", "Pet"],
  ["dog", "سگ", "Dog"],
  ["cat", "گربه", "Cat"],
  ["baby", "کودک", "Child"],
  ["doctor", "پزشک", "Doctor"],
  ["pill", "دارو", "Medicine"],
  ["brain", "سلامت روان", "Mental health"],
  ["gym", "ورزش", "Gym"],
  ["bike", "دوچرخه", "Bike"],
  ["fuel", "سوخت", "Fuel"],
  ["train", "قطار", "Train"],
  ["mapPin", "مکان", "Location"],
  ["hotel", "هتل", "Hotel"],
  ["luggage", "چمدان", "Luggage"],
  ["ticket", "بلیط", "Ticket"],
  ["music", "موسیقی", "Music"],
  ["game", "بازی", "Game"],
  ["camera", "عکاسی", "Camera"],
  ["book", "کتاب", "Book"],
  ["laptop", "لپ‌تاپ", "Laptop"],
  ["monitor", "کامپیوتر", "Monitor"],
  ["wifi", "اینترنت", "Internet"],
  ["headphones", "هدفون", "Headphones"],
  ["globe", "بین‌المللی", "International"],
  ["wrench", "تعمیرات", "Repairs"],
  ["hammer", "ساخت و ساز", "Construction"],
  ["paint", "نقاشی", "Painting"],
  ["water", "آب", "Water"],
  ["gas", "گاز", "Gas"],
  ["electricity", "برق", "Electricity"],
  ["plug", "تجهیزات برق", "Electrical equipment"],
  ["delivery", "رفت و آمد کالا", "Delivery"],
  ["package", "مرسوله", "Package"],
  ["pizza", "پیتزا", "Pizza"],
  ["sandwich", "ساندویچ", "Sandwich"],
  ["cake", "شیرینی", "Cake"],
  ["apple", "میوه", "Fruit"],
  ["restaurant", "رستوران", "Restaurant"],
  ["trees", "طبیعت", "Nature"],
  ["flower", "گل و گیاه", "Flowers"],
  ["sun", "تفریح", "Outdoors"],
  ["umbrella", "حمایت", "Protection"],
  ["watch", "ساعت", "Watch"],
  ["gem", "جواهرات", "Jewelry"],
  ["scissors", "آرایشگاه", "Hairdresser"],
] as const;

export type GlobalTransactionCategoryIcon = (typeof GLOBAL_TRANSACTION_CATEGORY_ICONS)[number][0];

export type CustomTransactionCategory = {
  id: string;
  type: TransactionType;
  name: string;
  color: string;
  icon: string;
  isGlobal?: boolean;
};
