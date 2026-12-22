import Image from "next/image";
import { mediaUrl } from "@/utils/media";

export function AppImage({
  src,
  size,
  className,
  alt = "",
  priority = false,
}: {
  src: string;
  size: number;
  className?: string;
  alt?: string;
  priority?: boolean;
}) {
  if (!src) return null;

  const resolved = mediaUrl(src);
  const svg = resolved.endsWith(".svg");
  const gif = resolved.endsWith(".gif");

  if (priority) {
    return (
      <Image
        src={resolved}
        alt={alt}
        width={size}
        height={size}
        className={className}
        preload
        fetchPriority="high"
        unoptimized={svg || gif}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      width={size}
      height={size}
      className={className}
      loading="lazy"
      decoding="async"
      unoptimized={svg || gif}
    />
  );
}
