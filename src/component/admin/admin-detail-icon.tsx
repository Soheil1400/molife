import { HandCoins, Landmark, Wallet } from "lucide-react";
import { AppImage } from "@/component/app-image";
import { AssetIcon } from "@/component/asset-icon";
import { ProviderIcon } from "@/component/provider-icon";
import { TxIcon } from "@/component/tx-icon";
import { isInstallmentProvider } from "@/utils/installments";
import type { AdminDetailVisual } from "@/model/admin";

export function AdminDetailIcon({ visual }: { visual: AdminDetailVisual }) {
  const size = 36;
  switch (visual.kind) {
    case "asset": return <AssetIcon type={visual.type} logo={visual.logo} size={size} />;
    case "category": return <TxIcon category={visual.category} iconOverride={visual.icon} colorOverride={visual.color} colored size={size} />;
    case "bank": if (visual.logo) return <AppImage src={visual.logo} size={size} className="rounded-lg bg-white object-contain p-1" />;
      break;
    case "provider": if (isInstallmentProvider(visual.provider)) return <ProviderIcon provider={visual.provider} size={size} />;
      break;
  }
  const Icon = visual.kind === "debt" ? HandCoins : visual.kind === "bank" ? Landmark : Wallet;
  return <span className="grid place-items-center rounded-lg bg-bg text-muted" style={{ width: size, height: size, display: "grid", placeItems: "center" }}><Icon size={19} aria-hidden="true" /></span>;
}
