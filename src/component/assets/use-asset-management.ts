import { type FormEvent, useEffect, useRef, useState } from "react";
import { currencyCode } from "@/utils/currencies";
import { assetBuyCurrency } from "@/utils/asset-math";
import { assetLabel, cashAccountName, cashAssetName, catalogItemForAsset } from "@/utils/assets";
import { formatInputAmount, formatInputDecimal, parseAmount, parseDecimal } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketCatalogItem, MarketCategoryId } from "@/model/market";
import type { AssetRecord } from "@/model/query";
import type { Snack } from "@/model/ui";
import { useAssetMutations } from "./use-asset-mutations";

export function useAssetManagement({ dict, locale, catalogById }: {
  dict: Dictionary;
  locale: Locale;
  catalogById: Record<string, MarketCatalogItem | undefined>;
}) {
  const [allocationOpen, setAllocationOpen] = useState(false);
  const [allocationVisible, setAllocationVisible] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [addStep, setAddStep] = useState(0);
  const [category, setCategory] = useState<MarketCategoryId | null>(null);
  const [editingLot, setEditingLot] = useState<AssetRecord | null>(null);
  const [editVisible, setEditVisible] = useState(false);
  const [type, setType] = useState("cash");
  const [quantity, setQuantity] = useState("");
  const [accountName, setAccountName] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [error, setError] = useState("");
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [pendingDeleteLot, setPendingDeleteLot] = useState<AssetRecord | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);

  const selectedItem = catalogItemForAsset(type, catalogById);
  const buyCurrency = assetBuyCurrency(
    type,
    selectedItem?.unit ?? (type === "gold_global" ? "usd" : null),
  );
  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  const { saveAsset, deleteAsset } = useAssetMutations({
    onSaved: (result) => {
      if (result === "updated") {
        closeEditDrawer();
        showSnack(dict.assetUpdated);
      } else {
        closeAddDrawer();
        showSnack(dict.assetAdded);
      }
    },
    onSaveError: () => {
      setError(dict.error);
      showSnack(dict.error, "err");
    },
    onDeleted: (target) => {
      if (target.kind === "lot") {
        closeDeleteDrawer();
        showSnack(dict.lotDeleted);
      } else {
        if (expandedType === target.type) {
          setExpandedType(null);
          setDetailVisible(false);
        }
        closeDeleteDrawer();
        showSnack(dict.assetDeleted);
      }
    },
    onDeleteError: () => showSnack(dict.error, "err"),
  });

  function resetAddForm() {
    setAddStep(0);
    setCategory(null);
    setQuantity("");
    setAccountName("");
    setBuyPrice("");
    setType("cash");
    setError("");
  }

  function openDetailDrawer(assetType: string) {
    setExpandedType(assetType);
    requestAnimationFrame(() => setDetailVisible(true));
  }

  function closeDetailDrawer() {
    setDetailVisible(false);
    window.setTimeout(() => setExpandedType(null), 280);
  }

  function openAddDrawer() {
    setEditing(false);
    setExpandedType(null);
    setDetailVisible(false);
    resetAddForm();
    setAdding(true);
    requestAnimationFrame(() => setAddVisible(true));
  }

  function closeAddDrawer() {
    setAddVisible(false);
    window.setTimeout(() => {
      setAdding(false);
      resetAddForm();
    }, 280);
  }

  function goAddBack() {
    if (addStep === 0) {
      closeAddDrawer();
      return;
    }
    setError("");
    if (addStep === 2 && (type === "cash" || !category)) {
      setAddStep(0);
      return;
    }
    setAddStep((step) => step - 1);
  }

  function startEdit(lot: AssetRecord) {
    setEditingLot(lot);
    setType(lot.type);
    setAccountName(lot.type === "cash" ? cashAccountName(lot.name) : "");
    setQuantity(
      lot.type === "cash"
        ? formatInputAmount(String(Math.round(lot.quantity)), locale)
        : formatInputDecimal(String(lot.quantity), locale),
    );
    setBuyPrice(
      lot.buyPrice == null
        ? ""
        : (lot.buyCurrency === "usd" || currencyCode(lot.type))
          ? formatInputDecimal(String(lot.buyPrice), locale)
          : formatInputAmount(String(Math.round(lot.buyPrice)), locale),
    );
    setError("");
    setEditing(false);
    requestAnimationFrame(() => setEditVisible(true));
  }

  function closeEditDrawer() {
    setEditVisible(false);
    window.setTimeout(() => {
      setEditingLot(null);
      setQuantity("");
      setAccountName("");
      setBuyPrice("");
      setType("cash");
      setError("");
    }, 280);
  }

  function openDeleteDrawer(assetType: string) {
    setPendingDeleteLot(null);
    setPendingDelete(assetType);
    requestAnimationFrame(() => setDrawerVisible(true));
  }

  function openDeleteLotDrawer(lot: AssetRecord) {
    setPendingDelete(null);
    setPendingDeleteLot(lot);
    requestAnimationFrame(() => setDrawerVisible(true));
  }

  function closeDeleteDrawer() {
    setDrawerVisible(false);
    window.setTimeout(() => {
      setPendingDelete(null);
      setPendingDeleteLot(null);
    }, 280);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (saveAsset.isPending) return;
    const parsedQuantity = type === "cash" ? parseAmount(quantity) : parseDecimal(quantity);
    const parsedBuy =
      type === "cash" || !buyPrice
        ? null
        : (buyCurrency === "usd" || currencyCode(type))
          ? parseDecimal(buyPrice)
          : parseAmount(buyPrice) || parseDecimal(buyPrice);
    if (parsedQuantity <= 0 || (parsedBuy != null && parsedBuy <= 0)) {
      setError(dict.required);
      showSnack(dict.required, "warn");
      return;
    }
    saveAsset.mutate({
      id: editingLot?.id,
      name: type === "cash" ? cashAssetName(accountName) : assetLabel(type, catalogById, locale, dict),
      type,
      quantity: parsedQuantity,
      buyPrice: parsedBuy,
      manualValue: null,
    });
  }

  function toggleEditing() {
    setEditing((value) => !value);
    setExpandedType(null);
    setDetailVisible(false);
  }

  function openAllocation() {
    setAllocationOpen(true);
    requestAnimationFrame(() => setAllocationVisible(true));
  }

  function closeAllocation() {
    setAllocationVisible(false);
    window.setTimeout(() => setAllocationOpen(false), 280);
  }

  function pickCash() {
    setCategory(null);
    setType("cash");
    setQuantity("");
    setAccountName("");
    setBuyPrice("");
    setError("");
    setAddStep(2);
  }

  function pickCategory(id: MarketCategoryId) {
    setCategory(id);
    setError("");
    setAddStep(1);
  }

  function pickType(item: string) {
    setType(item);
    setQuantity("");
    setAccountName("");
    setBuyPrice("");
    setError("");
    setAddStep(2);
  }

  const addTitle =
    addStep === 0 ? dict.pickAssetCategory : addStep === 1 ? dict.pickAssetType : dict.assetDetails;
  const editingItem = editingLot ? catalogItemForAsset(editingLot.type, catalogById) : null;

  return {
    allocationOpen, allocationVisible, openAllocation, closeAllocation,
    adding, addVisible, addStep, addTitle, category, type, quantity, accountName, buyPrice, error,
    editingLot, editingItem, editVisible, expandedType, detailVisible, editing, toggleEditing,
    pendingDelete, pendingDeleteLot, drawerVisible, snack, saveAsset, deleteAsset,
    openAddDrawer, closeAddDrawer, goAddBack, pickCash, pickCategory, pickType,
    startEdit, closeEditDrawer, openDetailDrawer, closeDetailDrawer, openDeleteDrawer,
    openDeleteLotDrawer, closeDeleteDrawer, setQuantity, setAccountName, setBuyPrice, onSubmit,
  };
}
