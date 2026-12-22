import { AppImage } from "@/component/app-image";

type BrandLogoProps = {
  size?: number;
  className?: string;
};

export function BrandLogo({ size = 44, className = "" }: BrandLogoProps) {
  return (
    <AppImage
      src="/icons/icon-192.png"
      size={size}
      alt=""
      priority
      className={`rounded-[12px] ${className}`}
    />
  );
}
