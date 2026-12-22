type BrandLogoProps = {
  size?: number;
  className?: string;
};

export function BrandLogo({ size = 44, className = "" }: BrandLogoProps) {
  return (
    <img
      src="/icons/icon-192.png"
      alt=""
      width={size}
      height={size}
      className={`rounded-[12px] ${className}`}
    />
  );
}
