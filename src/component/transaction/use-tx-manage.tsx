"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Snackbar } from "@/component/snackbar";
import { TxDeleteDrawer } from "@/component/transaction/tx-delete-drawer";
import { TxEditDrawer } from "@/component/transaction/tx-edit-drawer";
import { TxRevertDrawer } from "@/component/transaction/tx-revert-drawer";
import { api } from "@/utils/client";
import { invalidateTransactionQueries } from "@/utils/queries";
import { isLockedTx } from "@/utils/tx-meta";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";
import type { Snack } from "@/model/ui";

export function useTxManage(locale: Locale, dict: Dictionary) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<HomeTx | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);
  const managing = editOpen || deleteOpen;

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  function startEdit(tx: HomeTx) {
    setSelected(tx);
    setEditOpen(true);
    requestAnimationFrame(() => setEditVisible(true));
  }

  function closeEdit() {
    setEditVisible(false);
    window.setTimeout(() => {
      setEditOpen(false);
      setSelected(null);
    }, 280);
  }

  function startDelete(tx: HomeTx) {
    setSelected(tx);
    setDeleteOpen(true);
    requestAnimationFrame(() => setDeleteVisible(true));
  }

  function closeDelete() {
    setDeleteVisible(false);
    window.setTimeout(() => {
      setDeleteOpen(false);
      setSelected(null);
    }, 280);
  }

  const deleteTx = useMutation({
    mutationFn: (id: string) => api(`/api/transactions/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await invalidateTransactionQueries(queryClient);
      closeDelete();
      showSnack(dict.txDeleted);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  const revertTx = useMutation({
    mutationFn: ({ id, refund }: { id: string; refund: boolean }) =>
      api(`/api/transactions/${id}/revert`, {
        method: "POST",
        body: JSON.stringify({ refund }),
      }),
    onSuccess: async (_data, variables) => {
      await invalidateTransactionQueries(queryClient);
      closeDelete();
      showSnack(
        locale === "fa"
          ? variables.refund
            ? "پرداخت برگشت خورد و مبلغ به حساب عودت شد"
            : "پرداخت بدون تغییر موجودی به حالت پرداخت‌نشده برگشت"
          : variables.refund
            ? "Payment reverted and refunded to account"
            : "Payment reverted without refund",
      );
    },
    onError: () => showSnack(dict.error, "err"),
  });

  const drawers = (
    <>
      {editOpen && selected ? (
        <TxEditDrawer
          visible={editVisible}
          tx={selected}
          locale={locale}
          dict={dict}
          onClose={closeEdit}
          onSaved={() => {
            closeEdit();
            showSnack(dict.txUpdated);
          }}
          onError={(message) => showSnack(message, message === dict.required ? "warn" : "err")}
        />
      ) : null}
      {deleteOpen && selected ? (
        isLockedTx(selected) ? (
          <TxRevertDrawer
            visible={deleteVisible}
            locale={locale}
            dict={dict}
            pending={revertTx.isPending}
            onClose={closeDelete}
            onConfirm={(refund) => revertTx.mutate({ id: selected.id, refund })}
          />
        ) : (
          <TxDeleteDrawer
            visible={deleteVisible}
            dict={dict}
            onClose={closeDelete}
            onConfirm={() => deleteTx.mutate(selected.id)}
          />
        )
      ) : null}
      {snack ? <Snackbar snack={snack} /> : null}
    </>
  );

  return { managing, editingId: editOpen ? selected?.id : undefined, startEdit, startDelete, drawers };
}
