import type { ReactNode } from "react";

export function PageHeader({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <header className={`page-header ${className}`.trim()}>{children}</header>;
}
