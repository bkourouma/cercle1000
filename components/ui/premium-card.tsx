import type { ReactNode } from "react";

import { Card } from "./card";

type PremiumCardProps = {
  children: ReactNode;
  className?: string;
  variant?: "default" | "glass" | "bordered" | "highlighted";
};

export function PremiumCard({
  children,
  className,
  variant = "glass"
}: PremiumCardProps) {
  return (
    <Card className={className} variant={variant}>
      {children}
    </Card>
  );
}
