import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/client";
import { queryKeys } from "@/utils/queries";

export type AssetDeleteTarget =
  | { kind: "lot"; id: string }
  | { kind: "asset"; type: string };

export function useAssetMutations({
  onSaved, onSaveError, onDeleted, onDeleteError,
}: {
  onSaved: (result: "updated" | "created") => void;
  onSaveError: () => void;
  onDeleted: (target: AssetDeleteTarget) => void;
  onDeleteError: () => void;
}) {
  const queryClient = useQueryClient();
  const saveAsset = useMutation({
    mutationFn: async (payload: {
      name: string;
      type: string;
      quantity: number;
      buyPrice: number | null;
      manualValue: null;
      id?: string;
    }) => {
      if (payload.id) {
        await api(`/api/assets/${payload.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        return "updated" as const;
      }
      await api("/api/assets", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return "created" as const;
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.assets });
      onSaved(result);
    },
    onError: onSaveError,
  });

  const deleteAsset = useMutation({
    mutationFn: async (target: AssetDeleteTarget) => {
      if (target.kind === "lot") {
        await api(`/api/assets/${target.id}`, { method: "DELETE" });
        return target;
      }
      await api(`/api/assets?type=${encodeURIComponent(target.type)}`, {
        method: "DELETE",
      });
      return target;
    },
    onSuccess: async (target) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.assets });
      onDeleted(target);
    },
    onError: onDeleteError,
  });

  return { saveAsset, deleteAsset };
}
