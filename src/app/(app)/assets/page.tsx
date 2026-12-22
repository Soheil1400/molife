"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";
import { AssetIcon } from "@/components/asset-icon";
import { PlusIcon } from "@/components/plus-icon";
import { BackButton } from "@/components/back-button";
import { ProfileButton } from "@/components/profile-button";
import { useApp } from "@/components/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/components/skeleton";
import { assetBuyCurrency } from "@/lib/asset-math";
import { api } from "@/lib/client";
import {
  ASSET_CATEGORIES,
  ASSET_TYPES,
  type AssetCategoryId,
  type AssetType,
} from "@/lib/constants";
import {
  formatGrouped,
  formatInputAmount,
  formatInputDecimal,
  formatMarketPrice,
  formatQuantity,
  formatToman,
  parseAmount,
  parseDecimal,
} from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";

type Asset = {
  id: string;
  name: string;
  type: AssetType;
  quantity: number;
  buyPrice: number | null;
  manualValue: number | null;
  liveValue: number;
  costValue: number | null;
  pnl: number | null;
  buyCurrency: "toman" | "usd" | null;
};

type AssetGroup = {
  type: AssetType;
  lots: Asset[];
  quantity: number;
  liveValue: number;
  pnl: number | null;
};

type Snack = {
  text: string;
  tone: "ok" | "err" | "warn";
};

function assetUnit(type: AssetType, dict: Dictionary) {
  if (type === "cash") return dict.toman;
  if (type === "usdt") return dict.usdt;
  if (type === "gold18") return dict.gram;
  if (type === "gold_global") return dict.ounce;
  if (type === "btc") return dict.btc;
  if (type === "eth") return dict.eth;
  return dict.share;
}

function formatAssetQuantity(
  type: AssetType,
  quantity: number,
  locale: "fa" | "en",
  dict: Dictionary,
) {
  const amount =
    type === "cash"
      ? formatGrouped(Math.round(quantity), locale)
      : formatQuantity(quantity, locale);
  return `${amount} ${assetUnit(type, dict)}`;
}

function categoryLabel(id: AssetCategoryId, dict: Dictionary) {
  if (id === "cash") return dict.cashCategory;
  if (id === "tether") return dict.tetherCategory;
  if (id === "gold") return dict.goldCategory;
  if (id === "crypto") return dict.cryptoCategory;
  return dict.stocksCategory;
}

function pnlClass(pnl: number) {
  if (pnl > 0) return "text-income";
  if (pnl < 0) return "text-danger";
  return "muted";
}

function groupAssets(assets: Asset[]): AssetGroup[] {
  const map = new Map<AssetType, Asset[]>();
  for (const asset of assets) {
    const list = map.get(asset.type) ?? [];
    list.push(asset);
    map.set(asset.type, list);
  }
  return ASSET_TYPES.filter((type) => map.has(type)).map((type) => {
    const lots = map.get(type) ?? [];
    const priced = lots.filter((lot) => lot.pnl != null);
    return {
      type,
      lots,
      quantity: lots.reduce((sum, lot) => sum + lot.quantity, 0),
      liveValue: lots.reduce((sum, lot) => sum + lot.liveValue, 0),
      pnl: priced.length ? priced.reduce((sum, lot) => sum + (lot.pnl ?? 0), 0) : null,
    };
  });
}

function TomanAmount({
  value,
  locale,
  dict,
  className,
}: {
  value: number;
  locale: "fa" | "en";
  dict: Dictionary;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-baseline gap-0.5 whitespace-nowrap ${className ?? ""}`}>
      <span>{formatGrouped(Math.round(value), locale)}</span>
      <span className="text-[10px] font-medium leading-none opacity-80">{dict.toman}</span>
    </span>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm muted">{label}</span>
      <input
        className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default function AssetsPage() {
  const { dict, locale } = useApp();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [adding, setAdding] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [addStep, setAddStep] = useState(0);
  const [addHeight, setAddHeight] = useState<number>();
  const [category, setCategory] = useState<AssetCategoryId | null>(null);
  const [editingLot, setEditingLot] = useState<Asset | null>(null);
  const [editVisible, setEditVisible] = useState(false);
  const [type, setType] = useState<AssetType>("cash");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedType, setExpandedType] = useState<AssetType | null>(null);
  const [editing, setEditing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AssetType | null>(null);
  const [pendingDeleteLot, setPendingDeleteLot] = useState<Asset | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const addStepRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const snackTimer = useRef<number | null>(null);

  const groups = useMemo(() => groupAssets(assets), [assets]);
  const buyCurrency = assetBuyCurrency(type);
  const categoryTypes =
    ASSET_CATEGORIES.find((item) => item.id === category)?.types ?? [];
  const rtl = locale === "fa";

  async function load() {
    const data = await api<{ assets: Asset[] }>(`/api/assets?t=${Date.now()}`);
    setAssets(data.assets);
    setLoading(false);
  }

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  useEffect(() => {
    load().catch(() => {
      setError(dict.error);
      setLoading(false);
    });
    const timer = setInterval(() => {
      load().catch(() => undefined);
    }, 5000);
    return () => {
      clearInterval(timer);
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, [dict.error]);

  useLayoutEffect(() => {
    if (!adding) return;
    const node = addStepRefs.current[addStep];
    if (!node) return;
    const update = () => setAddHeight(node.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [adding, addStep, category, type, quantity, buyPrice, error, locale]);

  function resetAddForm() {
    setAddStep(0);
    setCategory(null);
    setQuantity("");
    setBuyPrice("");
    setType("cash");
    setError("");
    setAddHeight(undefined);
  }

  function openAddDrawer() {
    setEditing(false);
    setExpandedType(null);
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
    setAddStep((step) => step - 1);
  }

  function startEdit(lot: Asset) {
    setEditingLot(lot);
    setType(lot.type);
    setQuantity(
      lot.type === "cash"
        ? formatInputAmount(String(Math.round(lot.quantity)), locale)
        : formatInputDecimal(String(lot.quantity), locale),
    );
    setBuyPrice(
      lot.buyPrice == null
        ? ""
        : lot.buyCurrency === "usd"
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
      setBuyPrice("");
      setType("cash");
      setError("");
    }, 280);
  }

  function openDeleteDrawer(assetType: AssetType) {
    setPendingDeleteLot(null);
    setPendingDelete(assetType);
    requestAnimationFrame(() => setDrawerVisible(true));
  }

  function openDeleteLotDrawer(lot: Asset) {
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
    const parsedQuantity = type === "cash" ? parseAmount(quantity) : parseDecimal(quantity);
    const parsedBuy =
      type === "cash" || !buyPrice
        ? null
        : buyCurrency === "usd"
          ? parseDecimal(buyPrice)
          : parseAmount(buyPrice) || parseDecimal(buyPrice);
    if (parsedQuantity <= 0 || (parsedBuy != null && parsedBuy <= 0)) {
      setError(dict.required);
      showSnack(dict.required, "warn");
      return;
    }
    try {
      const payload = {
        name: dict[type],
        type,
        quantity: parsedQuantity,
        buyPrice: parsedBuy,
        manualValue: null,
      };
      if (editingLot) {
        await api(`/api/assets/${editingLot.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        closeEditDrawer();
        showSnack(dict.assetUpdated);
      } else {
        await api("/api/assets", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        closeAddDrawer();
        showSnack(dict.assetAdded);
      }
      await load();
    } catch {
      setError(dict.error);
      showSnack(dict.error, "err");
    }
  }

  async function confirmDelete() {
    try {
      if (pendingDeleteLot) {
        await api(`/api/assets/${pendingDeleteLot.id}`, { method: "DELETE" });
        closeDeleteDrawer();
        showSnack(dict.lotDeleted);
      } else if (pendingDelete) {
        await api(`/api/assets?type=${encodeURIComponent(pendingDelete)}`, {
          method: "DELETE",
        });
        if (expandedType === pendingDelete) setExpandedType(null);
        closeDeleteDrawer();
        showSnack(dict.assetDeleted);
      } else {
        return;
      }
      await load();
    } catch {
      showSnack(dict.error, "err");
    }
  }

  const total = assets.reduce((sum, asset) => sum + asset.liveValue, 0);
  const quantityLabel = type === "cash" ? dict.amount : dict.quantity;
  const buyPriceLabel =
    buyCurrency === "usd" ? dict.buyPriceUsd : buyCurrency === "toman" ? dict.buyPriceToman : "";
  const addTitle =
    addStep === 0 ? dict.pickAssetCategory : addStep === 1 ? dict.pickAssetType : dict.assetDetails;

  if (loading) {
    return (
      <main className="px-4 pt-6">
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
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{dict.assets}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={`card flex h-11 w-11 items-center justify-center ${
              editing ? "bg-accent text-accent-ink" : ""
            }`}
            aria-label={editing ? dict.doneEdit : dict.editAssets}
            onClick={() => {
              setEditing((value) => !value);
              setExpandedType(null);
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
      </div>

      <section className="card mb-4 p-5">
        <p className="muted text-sm">{dict.totalAssets}</p>
        <p className="mt-2 text-3xl font-bold">
          <AnimatedNumber value={total} format={(value) => formatToman(value, locale)} />
        </p>
        <p className="muted mt-2 text-xs">{dict.netWorthHint}</p>
      </section>

      {error && !adding && !editingLot ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
      {groups.length === 0 ? <p className="muted">{dict.emptyAssets}</p> : null}
      <div className="space-y-3">
        {groups.map((group) => {
          const expanded = expandedType === group.type;
          return (
            <div key={group.type} className="card overflow-hidden">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <AssetIcon type={group.type} />
                  <div>
                    <p className="font-semibold">{dict[group.type]}</p>
                    <p className="muted text-xs">
                      {formatAssetQuantity(group.type, group.quantity, locale, dict)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-semibold">
                    <AnimatedNumber
                      value={group.liveValue}
                      format={(value) => formatToman(value, locale)}
                    />
                  </p>
                  {editing ? (
                    <button
                      type="button"
                      onClick={() => openDeleteDrawer(group.type)}
                      className="text-danger"
                      aria-label={dict.delete}
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedType((current) =>
                          current === group.type ? null : group.type,
                        )
                      }
                      className="muted"
                      aria-expanded={expanded}
                      aria-label={dict.purchases}
                    >
                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-300 ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>
              </div>
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  expanded && !editing ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div
                  className="overflow-hidden"
                  inert={!expanded || editing ? true : undefined}
                >
                  <div className="space-y-3 border-t border-line px-4 py-3">
                    {group.type !== "cash" ? (
                      group.pnl != null ? (
                        <p className={`text-sm font-semibold ${pnlClass(group.pnl)}`}>
                          {group.pnl >= 0 ? dict.profit : dict.loss}:{" "}
                          <TomanAmount
                            value={Math.abs(group.pnl)}
                            locale={locale}
                            dict={dict}
                          />
                        </p>
                      ) : (
                        <p className="muted text-xs">{dict.noBuyPrice}</p>
                      )
                    ) : null}
                    <div className="space-y-2">
                      {group.lots.map((lot) => (
                        <div
                          key={lot.id}
                          className="flex items-center gap-3 rounded-xl bg-bg px-3 py-3"
                        >
                          <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-1">
                            <p className="whitespace-nowrap text-sm font-medium">
                              {formatAssetQuantity(lot.type, lot.quantity, locale, dict)}
                            </p>
                            <p className="text-end text-sm font-semibold">
                              <TomanAmount value={lot.liveValue} locale={locale} dict={dict} />
                            </p>
                            {lot.type !== "cash" ? (
                              <>
                                <p className="muted whitespace-nowrap text-xs">
                                  {lot.buyPrice != null ? (
                                    lot.buyCurrency === "usd" ? (
                                      `${dict.buyPriceLabel}: ${formatMarketPrice(lot.buyPrice, "usd", locale)}`
                                    ) : (
                                      <span className="inline-flex items-baseline gap-1">
                                        <span>{dict.buyPriceLabel}:</span>
                                        <TomanAmount
                                          value={lot.buyPrice}
                                          locale={locale}
                                          dict={dict}
                                        />
                                      </span>
                                    )
                                  ) : (
                                    dict.noBuyPrice
                                  )}
                                </p>
                                <p
                                  className={`text-end text-xs font-semibold ${
                                    lot.pnl != null ? pnlClass(lot.pnl) : "muted"
                                  }`}
                                >
                                  {lot.pnl != null ? (
                                    <span className="inline-flex items-baseline justify-end gap-1 whitespace-nowrap">
                                      <span>{lot.pnl >= 0 ? dict.profit : dict.loss}:</span>
                                      <TomanAmount
                                        value={Math.abs(lot.pnl)}
                                        locale={locale}
                                        dict={dict}
                                      />
                                    </span>
                                  ) : (
                                    "—"
                                  )}
                                </p>
                              </>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              className="card flex h-8 w-8 items-center justify-center"
                              aria-label={dict.editAsset}
                              onClick={() => startEdit(lot)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="card flex h-8 w-8 items-center justify-center text-danger"
                              aria-label={dict.delete}
                              onClick={() => openDeleteLotDrawer(lot)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {adding ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              addVisible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={closeAddDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              addVisible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <div className="mb-4 flex items-center gap-3">
              {addStep > 0 ? <BackButton onClick={goAddBack} /> : null}
              <div>
                <p className="text-lg font-bold">{dict.addAsset}</p>
                <p className="muted text-sm">{addTitle}</p>
              </div>
            </div>
            <div
              className="overflow-hidden transition-[height] duration-300 ease-out"
              style={{ height: addHeight }}
            >
              <div
                className="flex transition-transform duration-300 ease-out"
                style={{
                  alignItems: "flex-start",
                  transform: `translateX(${rtl ? addStep * 100 : -addStep * 100}%)`,
                }}
              >
                <div
                  ref={(node) => {
                    addStepRefs.current[0] = node;
                  }}
                  className="w-full shrink-0 space-y-2"
                >
                  {ASSET_CATEGORIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="flex w-full items-center rounded-2xl border border-line bg-bg px-4 py-3 text-start"
                      onClick={() => {
                        setCategory(item.id);
                        setError("");
                        setAddStep(1);
                      }}
                    >
                      <span className="font-semibold">{categoryLabel(item.id, dict)}</span>
                    </button>
                  ))}
                </div>
                <div
                  ref={(node) => {
                    addStepRefs.current[1] = node;
                  }}
                  className="w-full shrink-0 space-y-2"
                >
                  {categoryTypes.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-3 text-start"
                      onClick={() => {
                        setType(item);
                        setQuantity("");
                        setBuyPrice("");
                        setError("");
                        setAddStep(2);
                      }}
                    >
                      <AssetIcon type={item} size={40} />
                      <span className="font-semibold">{dict[item]}</span>
                    </button>
                  ))}
                </div>
                <div
                  ref={(node) => {
                    addStepRefs.current[2] = node;
                  }}
                  className="w-full shrink-0"
                >
                  <form className="space-y-4" onSubmit={onSubmit}>
                    <div className="flex items-center gap-3">
                      <AssetIcon type={type} />
                      <p className="font-semibold">{dict[type]}</p>
                    </div>
                    <Field
                      label={quantityLabel}
                      value={quantity}
                      onChange={(value) =>
                        setQuantity(
                          type === "cash"
                            ? formatInputAmount(value, locale)
                            : formatInputDecimal(value, locale),
                        )
                      }
                    />
                    {buyCurrency ? (
                      <Field
                        label={buyPriceLabel}
                        value={buyPrice}
                        onChange={(value) =>
                          setBuyPrice(
                            buyCurrency === "usd"
                              ? formatInputDecimal(value, locale)
                              : formatInputAmount(value, locale),
                          )
                        }
                      />
                    ) : null}
                    {error ? <p className="text-sm text-danger">{error}</p> : null}
                    <button className="accent-btn w-full rounded-lg py-3 font-semibold">
                      {dict.save}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {editingLot ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              editVisible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={closeEditDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              editVisible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <p className="mb-4 text-lg font-bold">{dict.editAsset}</p>
            <form className="space-y-4" onSubmit={onSubmit}>
              <div className="flex items-center gap-3">
                <AssetIcon type={type} />
                <p className="font-semibold">{dict[type]}</p>
              </div>
              <Field
                label={quantityLabel}
                value={quantity}
                onChange={(value) =>
                  setQuantity(
                    type === "cash"
                      ? formatInputAmount(value, locale)
                      : formatInputDecimal(value, locale),
                  )
                }
              />
              {buyCurrency ? (
                <Field
                  label={buyPriceLabel}
                  value={buyPrice}
                  onChange={(value) =>
                    setBuyPrice(
                      buyCurrency === "usd"
                        ? formatInputDecimal(value, locale)
                        : formatInputAmount(value, locale),
                    )
                  }
                />
              ) : null}
              {error ? <p className="text-sm text-danger">{error}</p> : null}
              <button className="accent-btn w-full rounded-lg py-3 font-semibold">{dict.save}</button>
            </form>
          </div>
        </div>
      ) : null}

      {pendingDelete || pendingDeleteLot ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              drawerVisible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={closeDeleteDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              drawerVisible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <p className="text-lg font-bold">
              {pendingDeleteLot ? dict.confirmDeleteLot : dict.confirmDeleteAsset}
            </p>
            <p className="muted mt-2 text-sm">{dict.confirmDeleteHint}</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="rounded-lg bg-bg py-3 font-semibold"
                onClick={closeDeleteDrawer}
              >
                {dict.cancel}
              </button>
              <button
                type="button"
                className="rounded-lg bg-danger py-3 font-semibold text-white"
                onClick={() => confirmDelete().catch(() => undefined)}
              >
                {dict.delete}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {snack ? (
        <div
          className={`snackbar fixed top-6 left-1/2 z-50 w-max max-w-[min(calc(100%-2.5rem),280px)] -translate-x-1/2 rounded-xl px-3 py-2 text-center text-xs font-semibold text-white shadow-[var(--shadow-nav)] ${
            snack.tone === "err"
              ? "bg-danger"
              : snack.tone === "warn"
                ? "bg-warning"
                : "bg-income"
          }`}
          role="status"
        >
          {snack.text}
        </div>
      ) : null}
    </main>
  );
}
