import { PROVIDER_META } from "@/lib/installments";
import type { InstallmentProvider } from "@/lib/constants";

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
    <img
      src={meta.logo}
      alt=""
      className={
        snapp
          ? "rounded-lg object-cover"
          : "rounded-lg bg-white object-contain p-1"
      }
      style={{ width: size, height: size }}
    />
  );
}
