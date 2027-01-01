import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { SortableAssetGroupCard } from "@/component/assets/asset-group-card";
import { assetLabel, assetLogo, catalogItemForAsset } from "@/utils/assets";
import type { AssetGroup } from "@/model/asset";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketCatalogItem } from "@/model/market";

export function AssetGroupList({ groups, catalogById, locale, dict, editing, moveGroup, onOpen, onDeleteGroup }: {
  groups: AssetGroup[];
  catalogById: Record<string, MarketCatalogItem | undefined>;
  locale: Locale;
  dict: Dictionary;
  editing: boolean;
  moveGroup: (id: string, to: number) => void;
  onOpen: (id: string) => void;
  onDeleteGroup: (id: string) => void;
}) {
  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled || editing) return;
        const { source } = event.operation;
        if (!isSortable(source) || source.initialIndex === source.index) return;
        moveGroup(String(source.id), source.index);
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
              onOpen={() => onOpen(group.type)}
              onDeleteGroup={() => onDeleteGroup(group.type)}
            />
          );
        })}
      </div>
    </DragDropProvider>
  );
}
