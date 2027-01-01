"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { arrayMove } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { ChartPie, Pencil } from "lucide-react";
import { AnimatedNumber } from "@/component/animated-number";
import { AssetAllocationDrawer } from "@/component/assets/asset-allocation-drawer";
import { AssetAddDrawer } from "@/component/assets/asset-add-drawer";
import { AssetDeleteDrawer } from "@/component/assets/asset-delete-drawer";
import { AssetEditDrawer } from "@/component/assets/asset-edit-drawer";
import { AssetGroupDetailDrawer, SortableAssetGroupCard } from "@/component/assets/asset-group-card";
import { GoalProgress } from "@/component/goal-progress";
import { PlusIcon } from "@/component/plus-icon";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { currencyCode } from "@/utils/currencies";
import { assetBuyCurrency } from "@/utils/asset-math";
import {
  assetLabel,
  cashAccountName,
  cashAssetName,
  assetLogo,
  catalogItemForAsset,
  groupAssets,
  orderAssetGroups,
  persistAssetGroupOrder,
  readAssetGroupOrder,
  sumLiveValue,
} from "@/utils/assets";
import { api } from "@/utils/client";
import {
  formatInputAmount,
  formatInputDecimal,
  formatToman,
  parseAmount,
  parseDecimal,
} from "@/utils/format";
import { catalogMap } from "@/utils/market-catalog";
import { assetsQuery, marketCatalogQuery, profileQuery, queryKeys } from "@/utils/queries";
import type { MarketCategoryId } from "@/model/market";
import type { AssetRecord } from "@/model/query";
import type { Snack } from "@/model/ui";

export function AssetsView() {
  const { dict, locale } = useApp();
  const queryClient = useQueryClient();
  const assetsQueryResult = useQuery(assetsQuery());
  const catalogQueryResult = useQuery(marketCatalogQuery());
  const profileQueryResult = useQuery(profileQuery());
  const assets = assetsQueryResult.data?.assets;
  const catalogItems = catalogQueryResult.data?.items ?? [];
  const catalogCategories = catalogQueryResult.data?.categories ?? [];
  const catalogById = useMemo(() => catalogMap([...catalogItems, ...(catalogQueryResult.data?.inactiveItems ?? [])]), [catalogItems, catalogQueryResult.data?.inactiveItems]);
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

  const [groupOrder, setGroupOrder] = useState<string[]>([]);
  const groups = useMemo(
    () => orderAssetGroups(groupAssets(assets ?? []), groupOrder),
    [assets, groupOrder],
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setGroupOrder(readAssetGroupOrder());
    });
    return () => {
      active = false;
    };
  }, []);
  const selectedItem = catalogItemForAsset(type, catalogById);
  const buyCurrency = assetBuyCurrency(
    type,
    selectedItem?.unit ?? (type === "gold_global" ? "usd" : null),
  );
  const rtl = locale === "fa";
  const loading = assetsQueryResult.isPending;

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
      if (result === "updated") {
        closeEditDrawer();
        showSnack(dict.assetUpdated);
      } else {
        closeAddDrawer();
        showSnack(dict.assetAdded);
      }
    },
    onError: () => {
      setError(dict.error);
      showSnack(dict.error, "err");
    },
  });

  const deleteAsset = useMutation({
    mutationFn: async () => {
      if (pendingDeleteLot) {
        await api(`/api/assets/${pendingDeleteLot.id}`, { method: "DELETE" });
        return "lot" as const;
      }
      if (pendingDelete) {
        await api(`/api/assets?type=${encodeURIComponent(pendingDelete)}`, {
          method: "DELETE",
        });
        return "asset" as const;
      }
      throw new Error("missing_delete_target");
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.assets });
      if (result === "lot") {
        closeDeleteDrawer();
        showSnack(dict.lotDeleted);
      } else {
        if (expandedType === pendingDelete) {
          setExpandedType(null);
          setDetailVisible(false);
        }
        closeDeleteDrawer();
        showSnack(dict.assetDeleted);
      }
    },
    onError: () => {
      showSnack(dict.error, "err");
    },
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

  const detailGroup = groups.find((group) => group.type === expandedType);
  const total = sumLiveValue(assets ?? []);
  const addTitle =
    addStep === 0 ? dict.pickAssetCategory : addStep === 1 ? dict.pickAssetType : dict.assetDetails;
  const editingItem = editingLot ? catalogItemForAsset(editingLot.type, catalogById) : null;

  if (loading) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        <section className="card mb-4 space-y-3 p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-44" />
        </section>
        <CardSkeleton rows={3} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{dict.assets}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="card accent-toggle flex h-11 w-11 items-center justify-center transition-colors"
            aria-pressed={editing}
            aria-label={editing ? dict.doneEdit : dict.editAssets}
            onClick={() => {
              setEditing((value) => !value);
              setExpandedType(null);
              setDetailVisible(false);
            }}
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            className="card flex h-11 w-11 items-center justify-center"
            onClick={openAddDrawer}
            aria-label={dict.addAsset}
          >
            <PlusIcon size={18} />
          </button>
          <ProfileButton />
        </div>
      </PageHeader>

      <section className="card mb-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="muted text-sm">{dict.totalAssets}</p>
          <button type="button" className="card flex h-9 w-9 items-center justify-center"
            aria-label={locale === "fa" ? "نمودار ترکیب دارایی‌ها" : "Asset allocation chart"} aria-haspopup="dialog"
            onClick={() => { setAllocationOpen(true); requestAnimationFrame(() => setAllocationVisible(true)); }}><ChartPie size={19} /></button>
        </div>
        <p className="mt-2 text-xl font-bold">
          <AnimatedNumber value={total} format={(value) => formatToman(value, locale)} />
        </p>
        <p className="muted mt-2 text-xs">
          {assets?.some((asset) => asset.priceUnavailable) ? dict.assetPricesIncomplete : dict.netWorthHint}
        </p>
        {profileQueryResult.data?.profile ? (
          <GoalProgress
            current={total}
            goalAmount={profileQueryResult.data.profile.goalAmount}
            locale={locale}
            dict={dict}
          />
        ) : null}
      </section>

      {(error && !adding && !editingLot) || assetsQueryResult.isError ? (
        <p className="mb-3 text-sm text-danger">{error || dict.error}</p>
      ) : null}
      {groups.length === 0 ? <p className="muted">{dict.emptyAssets}</p> : null}
      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled || editing) return;
          const { source } = event.operation;
          if (!isSortable(source) || source.initialIndex === source.index) return;
          const ids = groups.map((group) => group.type);
          const from = ids.indexOf(String(source.id));
          const to = source.index;
          if (from < 0 || !Number.isInteger(to) || to < 0 || to >= ids.length || from === to) return;
          const next = arrayMove(ids, from, to);
          setGroupOrder(next);
          persistAssetGroupOrder(next);
        }}
      >
        <div className="space-y-3">
          {groups.map((group, index) => {
            const item = catalogItemForAsset(group.type, catalogById);
            return (
              <SortableAssetGroupCard
                key={group.type}
                index={index}
                reorderable={groups.length > 1}
                group={group}
                label={assetLabel(group.type, catalogById, locale, dict)}
                logo={assetLogo(group.type, catalogById)}
                catalogItem={item}
                locale={locale}
                dict={dict}
                editing={editing}
                onOpen={() => openDetailDrawer(group.type)}
                onDeleteGroup={() => openDeleteDrawer(group.type)}
              />
            );
          })}
        </div>
      </DragDropProvider>

      {allocationOpen ? <AssetAllocationDrawer groups={groups} catalog={catalogById} categories={[...catalogCategories, ...(catalogQueryResult.data?.inactiveCategories ?? [])]} locale={locale} dict={dict} visible={allocationVisible} onClose={() => {
        setAllocationVisible(false); window.setTimeout(() => setAllocationOpen(false), 280);
      }} /> : null}
      {detailGroup ? (
        <AssetGroupDetailDrawer
          group={detailGroup}
          label={assetLabel(detailGroup.type, catalogById, locale, dict)}
          logo={assetLogo(detailGroup.type, catalogById)}
          catalogItem={catalogItemForAsset(detailGroup.type, catalogById)}
          locale={locale}
          dict={dict}
          visible={detailVisible}
          covered={Boolean(editingLot || pendingDeleteLot)}
          editingLotId={editingLot?.id}
          onClose={closeDetailDrawer}
          onEditLot={startEdit}
          onDeleteLot={openDeleteLotDrawer}
        />
      ) : null}

      {adding ? (
        <AssetAddDrawer
          visible={addVisible}
          adding={adding}
          pending={saveAsset.isPending}
          addStep={addStep}
          addTitle={addTitle}
          category={category}
          type={type}
          quantity={quantity}
          accountName={accountName}
          buyPrice={buyPrice}
          error={error}
          locale={locale}
          dict={dict}
          rtl={rtl}
          catalogItems={catalogItems}
          categories={catalogCategories}
          catalogPending={catalogQueryResult.isPending}
          onClose={closeAddDrawer}
          onBack={goAddBack}
          onPickCash={() => {
            setCategory(null);
            setType("cash");
            setQuantity("");
            setAccountName("");
            setBuyPrice("");
            setError("");
            setAddStep(2);
          }}
          onPickCategory={(id) => {
            setCategory(id);
            setError("");
            setAddStep(1);
          }}
          onPickType={(item) => {
            setType(item);
            setQuantity("");
            setAccountName("");
            setBuyPrice("");
            setError("");
            setAddStep(2);
          }}
          onQuantity={setQuantity}
          onAccountName={setAccountName}
          onBuyPrice={setBuyPrice}
          onSubmit={onSubmit}
        />
      ) : null}

      {editingLot ? (
        <AssetEditDrawer
          visible={editVisible}
          pending={saveAsset.isPending}
          type={type}
          label={assetLabel(type, catalogById, locale, dict)}
          logo={assetLogo(type, catalogById)}
          category={editingItem?.category}
          unit={editingItem?.unit ?? (type === "gold_global" ? "usd" : null)}
          quantity={quantity}
          accountName={accountName}
          buyPrice={buyPrice}
          error={error}
          locale={locale}
          dict={dict}
          onClose={closeEditDrawer}
          onQuantity={setQuantity}
          onAccountName={setAccountName}
          onBuyPrice={setBuyPrice}
          onSubmit={onSubmit}
        />
      ) : null}

      {pendingDelete || pendingDeleteLot ? (
        <AssetDeleteDrawer
          visible={drawerVisible}
          pending={deleteAsset.isPending}
          lotDelete={Boolean(pendingDeleteLot)}
          dict={dict}
          onClose={closeDeleteDrawer}
          onConfirm={() => {
            if (!deleteAsset.isPending) deleteAsset.mutate();
          }}
        />
      ) : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
