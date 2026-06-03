"use client";

import { Tag } from "antd";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  dot?: boolean;
  variant?: "default" | "success" | "warning" | "info" | "premium" | "new" | "level";
};

export function Badge({ children, className, dot = false, variant = "default" }: BadgeProps) {
  return (
    <Tag
      className={cn("badge", dot && "badge--with-dot", `badge--${variant}`, className)}
      variant="filled"
    >
      {dot ? <span aria-hidden="true" className="badge__dot" /> : null}
      {children}
    </Tag>
  );
}
