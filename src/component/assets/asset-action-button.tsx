import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

export function AssetActionButton({
  pending,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { pending: boolean }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 disabled:opacity-70 ${className}`}
      disabled={props.disabled || pending}
      aria-busy={pending}
    >
      {pending ? <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" /> : null}
      {children}
    </button>
  );
}
