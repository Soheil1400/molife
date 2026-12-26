# راهنمای اتصال Smart Paste به `add-transaction-drawer.tsx`

چون `tx-type-step.tsx` و `add-transaction-drawer.tsx` باید دقیقاً با کد فعلی خودت ادغام شوند، این ۳ قدم کوتاه را بزن:

## ۱. اضافه کردن اسلاید جدید به `src/model/ui.ts`
به تایپ `TxStepKey` مقدار `"smartPaste"` را اضافه کن:
```ts
export type TxStepKey =
  | "type"
  | "smartPaste"
  | "payMethod"
  | "provider"
  | "plan"
  | "details"
  | "date"
  | "category"
  | "newCategory";
```

## ۲. اضافه کردن دکمه متمایز «ثبت هوشمند» در `src/component/transaction/tx-type-step.tsx`
```tsx
import { SmartPasteButton } from "@/component/transaction/smart-paste-button";

// کنار ۳ دکمه خرج، درآمد و انتقال:
<SmartPasteButton onClick={onSmartPaste} />
```

## ۳. نمایش `SmartPasteView` در `src/component/add-transaction-drawer.tsx`
وقتی کاربر روی `SmartPasteButton` زد، `showSmartPaste` را `true` کن و به‌جای استپ‌ها، کامپوننت را رندر کن:
```tsx
import { SmartPasteView } from "@/component/transaction/smart-paste-view";

<SmartPasteView
  today={today}
  accounts={accounts}
  locale={locale}
  saving={savingBatch}
  onBack={() => setShowSmartPaste(false)}
  onSaveBatch={async (items) => {
    for (const item of items) {
      await api("/api/transactions", {
        method: "POST",
        body: JSON.stringify({
          type: item.type,
          name: item.title,
          amount: item.amount,
          category: item.suggestedCategory,
          accountId: item.accountId,
          year: item.jalaliYear,
          month: item.jalaliMonth,
          day: item.jalaliDay,
        }),
      });
    }
    await invalidateTransactionQueries(queryClient);
    onClose();
  }}
/>
```

## ۴. تست پارسر
```bash
npx vitest run src/utils/sms-parser.test.ts
```
