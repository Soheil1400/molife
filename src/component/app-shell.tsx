"use client";

import { Suspense, useState, type ReactNode } from "react";
import { AddTransactionDrawer } from "./add-transaction-drawer";
import { BottomNav, BottomNavFallback } from "./bottom-nav";
import { OfflineGate } from "./offline-gate";
import { OfflineStatusBar } from "./offline-status";
import { TxCategoryProvider } from "./transaction/tx-category-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const [adding, setAdding] = useState(false);

  return (
    <OfflineGate><TxCategoryProvider>
      <div className="phone-shell">
        <OfflineStatusBar />
        <div className="app-scroll">{children}</div>
        <Suspense fallback={<BottomNavFallback onAdd={() => setAdding(true)} />}>
          <BottomNav onAdd={() => setAdding(true)} />
        </Suspense>
        <AddTransactionDrawer open={adding} onClose={() => setAdding(false)} />
      </div>
    </TxCategoryProvider></OfflineGate>
  );
}
