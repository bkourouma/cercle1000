import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  variant?: "default" | "success" | "warning" | "premium" | "new";
};

export function Badge({ children, className, variant = "default" }: BadgeProps) {
  return <span className={cn("badge", `badge--${variant}`, className)}>{children}</span>;
}
