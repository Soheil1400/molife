import { Smartphone } from "lucide-react";
import { BackButton } from "@/component/back-button";

export function SmartPasteGuide({ platform, setPlatform, onBack }: {
  platform: "android" | "ios";
  setPlatform: (platform: "android" | "ios") => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => onBack()} />
        <div>
          <h2 className="text-lg font-bold">راهنمای ثبت هوشمند</h2>
          <p className="muted text-xs">نحوه ارسال یک یا چند پیامک بانکی</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#C6F54D]/35 bg-[#C6F54D]/10 p-3.5 text-xs leading-6">
        <p className="font-bold text-ink">نکته مهم: ثبت دسته‌جمعی</p>
        <p className="muted mt-1">
          می‌توانید چند پیامک بانکی (مثلاً تمام خرج‌های روز) را با هم کپی و در کادر ثبت هوشمند جای‌گذاری کنید؛ سیستم نوع (خرج/درآمد)، مبلغ، تاریخ و بانک هر پیامک را جداگانه تشخیص می‌دهد و رمز پویا یا پیامک‌های تبلیغاتی را نادیده می‌گیرد. پس از وارد کردن نام تراکنش و دسته‌بندی، ذخیره می‌شوند.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-bg p-1">
        <button
          type="button"
          onClick={() => setPlatform("android")}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition ${
            platform === "android" ? "accent-btn" : "muted"
          }`}
        >
          <Smartphone size={15} />
          اندروید
        </button>
        <button
          type="button"
          onClick={() => setPlatform("ios")}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition ${
            platform === "ios" ? "accent-btn" : "muted"
          }`}
        >
          <Smartphone size={15} />
          iOS (آیفون)
        </button>
      </div>

      {platform === "android" ? (
        <ol className="space-y-2.5 text-xs leading-6">
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۱. انتخاب پیامک‌ها:</span> در برنامه Messages گوشی، روی پیامک بانک انگشت نگه دارید و یک یا چند پیامک را انتخاب کرده و Copy بزنید.
          </li>
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۲. جای‌گذاری در اپ:</span> به ثبت هوشمند برگردید و دکمه «جای‌گذاری از کلیپ‌بورد» را بزنید.
          </li>
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۳. نام‌گذاری و دسته‌بندی:</span> برای هر مورد نام تراکنش و دسته‌بندی را وارد کنید و «ثبت» را بزنید.
          </li>
        </ol>
      ) : (
        <ol className="space-y-2.5 text-xs leading-6">
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۱. کپی پیامک:</span> در اپ Messages آیفون روی متن پیامک بانکی نگه دارید و Copy را بزنید (می‌توانید چند پیامک را یکی‌یکی اضافه کنید).
          </li>
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۲. اتوماسیون سریع (اختیاری):</span> می‌توانید در اپ Shortcuts یک Automation برای دریافت SMS از سرشماره بانک بسازید تا متن آن را در Clipboard ذخیره کند.
          </li>
          <li className="rounded-2xl bg-bg p-3">
            <span className="font-bold">۳. جای‌گذاری و ذخیره:</span> دکمه «جای‌گذاری از کلیپ‌بورد» را بزنید، نام و دسته‌بندی هر مورد را تعیین کرده و ذخیره کنید.
          </li>
        </ol>
      )}
    </div>
  );
}
