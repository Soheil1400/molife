"use client";

import { useState, type ReactNode } from "react";
import { AddTransactionDrawer } from "./add-transaction-drawer";
import { BottomNav } from "./bottom-nav";
import { TxCategoryProvider } from "./transaction/tx-category-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const [adding, setAdding] = useState(false);

  return (
    <TxCategoryProvider>
      <div className="phone-shell">
        <div className="app-scroll">{children}</div>
        <BottomNav onAdd={() => setAdding(true)} />
        <AddTransactionDrawer open={adding} onClose={() => setAdding(false)} />
      </div>
    </TxCategoryProvider>
  );
}
