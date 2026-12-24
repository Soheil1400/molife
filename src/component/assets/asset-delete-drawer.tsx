"use client";

import { AssetActionButton } from "@/component/assets/asset-action-button";
import type { Dictionary } from "@/model/i18n";

export function AssetDeleteDrawer({
  visible,
  pending,
  lotDelete,
  dict,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  pending: boolean;
  lotDelete: boolean;
  dict: Dictionary;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        disabled={pending}
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="text-lg font-bold">
          {lotDelete ? dict.confirmDeleteLot : dict.confirmDeleteAsset}
        </p>
        <p className="muted mt-2 text-sm">{dict.confirmDeleteHint}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="rounded-lg bg-bg py-3 font-semibold"
            disabled={pending}
            onClick={onClose}
          >
            {dict.cancel}
          </button>
          <AssetActionButton
            type="button"
            pending={pending}
            className="rounded-lg bg-danger py-3 font-semibold text-white"
            onClick={onConfirm}
          >
            {dict.delete}
          </AssetActionButton>
        </div>
      </div>
    </div>
  );
}
