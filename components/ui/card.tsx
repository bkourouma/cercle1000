import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./reveal";

type CardProps = {
  children: ReactNode;
  className?: string;
  variant?: "default" | "glass" | "bordered" | "highlighted";
};

export function Card({ children, className, variant = "default" }: CardProps) {
  return (
    <Reveal variant="scaleIn">
      <div
        className={cn(
          "ds-card",
          variant === "glass" && "glass-card",
          variant === "bordered" && "spotlight-border",
          variant === "highlighted" && "highlight-glow",
          className
        )}
      >
        <div className="ds-card__body">{children}</div>
      </div>
    </Reveal>
  );
}
