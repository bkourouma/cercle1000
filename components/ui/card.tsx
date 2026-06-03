"use client";

import { Card as AntCard } from "antd";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./reveal";

type CardProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  hoverable?: boolean;
  id?: string;
  variant?: "default" | "glass" | "bordered" | "highlighted";
};

export function Card({
  children,
  className,
  contentClassName,
  hoverable = true,
  id,
  variant = "default"
}: CardProps) {
  return (
    <Reveal variant="scaleIn">
      <AntCard
        className={cn(
          "ds-card",
          hoverable && "ds-card--hoverable",
          variant === "glass" && "glass-card",
          variant === "bordered" && "spotlight-border",
          variant === "highlighted" && "highlight-glow",
          className
        )}
        hoverable={hoverable}
        id={id}
        styles={{ body: { padding: 0 } }}
        variant="borderless"
      >
        <div className={cn("ds-card__body", contentClassName)}>{children}</div>
      </AntCard>
    </Reveal>
  );
}
