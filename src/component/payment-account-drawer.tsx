"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BackButton } from "@/component/back-button";
import { JalaliCalendar, JalaliDateField } from "@/component/jalali-date-field";
import { AccountSelectField } from "@/component/transaction/account-select-field";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { JalaliDate } from "@/model/installment";

export function PaymentAccountDrawer({
  visible,
  accounts,
  locale,
  dict,
  hideBalances,
  pending,
  today,
  defaultDate,
  onClose,
  onPick,
}: {
  visible: boolean;
  accounts: BankAccountRecord[];
  locale: Locale;
  dict: Dictionary;
  hideBalances: boolean;
  pending: boolean;
  today: JalaliDate;
  defaultDate: JalaliDate;
  onClose: () => void;
  onPick: (accountId: string | null, date: JalaliDate) => void;
}) {
  const rtl = locale === "fa";
  const initialAccount =
    accounts.find((account) => account.isDefault)?.id ?? accounts[0]?.id ?? null;
  const [accountId, setAccountId] = useState<string | null>(initialAccount);
  const [date, setDate] = useState<JalaliDate>(defaultDate);
  const [slide, setSlide] = useState<0 | 1>(0);
  const [height, setHeight] = useState<number>();
  const slideRefs = useRef<Array<HTMLDivElement | null>>([null, null]);

  useLayoutEffect(() => {
    const node = slideRefs.current[slide];
    if (!node) return;
    const update = () => {
      const max = Math.round(window.innerHeight * 0.68);
      setHeight(Math.min(node.scrollHeight, max));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [slide, visible, accountId, date, accounts.length]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[84dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 transition-transform duration-300 ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          {slide === 1 ? <BackButton onClick={() => setSlide(0)} /> : null}
          <div>
            <p className="text-lg font-bold">{dict.payFromAccount}</p>
            {slide === 1 ? <p className="muted text-sm">{dict.pickTxDate}</p> : null}
          </div>
        </div>
        <div
          className="overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height, maxHeight: "68dvh" }}
        >
          <div
            className="flex h-full transition-transform duration-300 ease-out"
            style={{
              alignItems: "flex-start",
              transform: `translateX(${rtl ? slide * 100 : -slide * 100}%)`,
            }}
          >
            <div className="h-full w-full shrink-0 overflow-y-auto">
              <div
                ref={(node) => {
                  slideRefs.current[0] = node;
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <AccountSelectField
                    accounts={accounts}
                    value={accountId}
                    locale={locale}
                    dict={dict}
                    hideBalances={hideBalances}
                    allowNone={accounts.length === 0}
                    label={dict.bankAccounts}
                    onChange={setAccountId}
                  />
                  <JalaliDateField
                    year={date.year}
                    month={date.month}
                    day={date.day}
                    today={today}
                    compact
                    allowFuture
                    onOpen={() => setSlide(1)}
                    onChange={setDate}
                  />
                </div>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => onPick(accountId, date)}
                  className="accent-btn w-full rounded-lg py-3 font-semibold disabled:opacity-50"
                >
                  {pending ? dict.loading : dict.loanMarkPaid}
                </button>
              </div>
            </div>
            <div className="h-full w-full shrink-0 overflow-y-auto">
              <div
                ref={(node) => {
                  slideRefs.current[1] = node;
                }}
              >
                <JalaliCalendar
                  year={date.year}
                  month={date.month}
                  day={date.day}
                  today={today}
                  allowFuture
                  onChange={(next) => {
                    setDate(next);
                    setSlide(0);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
