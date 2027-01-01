"use client";

import { Pencil } from "lucide-react";
import { AssetAllocationDrawer } from "@/component/assets/asset-allocation-drawer";
import { AssetAddDrawer } from "@/component/assets/asset-add-drawer";
import { AssetDeleteDrawer } from "@/component/assets/asset-delete-drawer";
import { AssetEditDrawer } from "@/component/assets/asset-edit-drawer";
import { AssetGroupDetailDrawer } from "@/component/assets/asset-group-card";
import { PlusIcon } from "@/component/plus-icon";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { assetLabel, assetLogo, catalogItemForAsset } from "@/utils/assets";
import { AssetGroupList } from "./asset-group-list";
import { AssetPortfolioSummary } from "./asset-portfolio-summary";
import { useAssetPortfolio } from "./use-asset-portfolio";
import { useAssetManagement } from "./use-asset-management";

export function AssetsView() {
  const { dict, locale } = useApp();
  const {
    assetsQueryResult, catalogQueryResult, profileQueryResult, assets, catalogItems,
    catalogCategories, catalogById, groups, total, moveGroup,
  } = useAssetPortfolio();
  const {
    allocationOpen, allocationVisible, openAllocation, closeAllocation,
    adding, addVisible, addStep, addTitle, category, type, quantity, accountName, buyPrice, error,
    editingLot, editingItem, editVisible, expandedType, detailVisible, editing, toggleEditing,
    pendingDelete, pendingDeleteLot, drawerVisible, snack, saveAsset, deleteAsset,
    openAddDrawer, closeAddDrawer, goAddBack, pickCash, pickCategory, pickType,
    startEdit, closeEditDrawer, openDetailDrawer, closeDetailDrawer, openDeleteDrawer,
    openDeleteLotDrawer, closeDeleteDrawer, setQuantity, setAccountName, setBuyPrice, onSubmit,
  } = useAssetManagement({ dict, locale, catalogById });
  const rtl = locale === "fa";
  const loading = assetsQueryResult.isPending;
  const detailGroup = groups.find((group) => group.type === expandedType);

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
            onClick={toggleEditing}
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

      <AssetPortfolioSummary total={total} priceUnavailable={assets?.some((asset) => asset.priceUnavailable)}
        profile={profileQueryResult.data?.profile} locale={locale} dict={dict} onOpenAllocation={openAllocation} />

      {(error && !adding && !editingLot) || assetsQueryResult.isError ? (
        <p className="mb-3 text-sm text-danger">{error || dict.error}</p>
      ) : null}
      {groups.length === 0 ? <p className="muted">{dict.emptyAssets}</p> : null}
      <AssetGroupList groups={groups} catalogById={catalogById} locale={locale} dict={dict}
        editing={editing} moveGroup={moveGroup} onOpen={openDetailDrawer} onDeleteGroup={openDeleteDrawer} />

      {allocationOpen ? <AssetAllocationDrawer groups={groups} catalog={catalogById} categories={[...catalogCategories, ...(catalogQueryResult.data?.inactiveCategories ?? [])]} locale={locale} dict={dict} visible={allocationVisible} onClose={closeAllocation} /> : null}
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
          onPickCash={pickCash}
          onPickCategory={pickCategory}
          onPickType={pickType}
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
            if (deleteAsset.isPending) return;
            if (pendingDeleteLot) {
              deleteAsset.mutate({ kind: "lot", id: pendingDeleteLot.id });
            } else if (pendingDelete) {
              deleteAsset.mutate({ kind: "asset", type: pendingDelete });
            }
          }}
        />
      ) : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
