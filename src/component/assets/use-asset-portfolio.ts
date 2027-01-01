import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { arrayMove } from "@dnd-kit/helpers";
import { groupAssets, orderAssetGroups, persistAssetGroupOrder, readAssetGroupOrder, sumLiveValue } from "@/utils/assets";
import { catalogMap } from "@/utils/market-catalog";
import { assetsQuery, marketCatalogQuery, profileQuery } from "@/utils/queries";

export function useAssetPortfolio() {
  const assetsQueryResult = useQuery(assetsQuery());
  const catalogQueryResult = useQuery(marketCatalogQuery());
  const profileQueryResult = useQuery(profileQuery());
  const assets = assetsQueryResult.data?.assets;
  const catalogItems = catalogQueryResult.data?.items ?? [];
  const catalogCategories = catalogQueryResult.data?.categories ?? [];
  const catalogById = useMemo(
    () => catalogMap([...(catalogQueryResult.data?.items ?? []), ...(catalogQueryResult.data?.inactiveItems ?? [])]),
    [catalogQueryResult.data?.items, catalogQueryResult.data?.inactiveItems],
  );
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

  function moveGroup(id: string, to: number) {
    const ids = groups.map((group) => group.type);
    const from = ids.indexOf(id);
    if (from < 0 || !Number.isInteger(to) || to < 0 || to >= ids.length || from === to) return;
    const next = arrayMove(ids, from, to);
    setGroupOrder(next);
    persistAssetGroupOrder(next);
  }

  return {
    assetsQueryResult, catalogQueryResult, profileQueryResult, assets, catalogItems,
    catalogCategories, catalogById, groups, total: sumLiveValue(assets ?? []), moveGroup,
  };
}
