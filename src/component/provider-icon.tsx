import { AppImage } from "@/component/app-image";
import { PROVIDER_META } from "@/utils/installments";
import type { InstallmentProvider } from "@/model/constants";

export function ProviderIcon({
  provider,
  size = 40,
}: {
  provider: InstallmentProvider | string;
  size?: number;
}) {
  const meta = PROVIDER_META[provider as InstallmentProvider];
  if (!meta) return null;
  const snapp = provider === "snapp";
  return (
    <AppImage
      src={meta.logo}
      size={size}
      className={
        snapp
          ? "rounded-lg object-cover"
          : "rounded-lg bg-white object-contain p-1"
      }
    />
  );
}
