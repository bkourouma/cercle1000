import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type FilterBarProps = {
  children: ReactNode;
  className?: string;
  meta?: ReactNode;
};

export function FilterBar({ children, className, meta }: FilterBarProps) {
  return (
    <Card className={cn("filter-bar", className)} variant="glass">
      {children}
      {meta ? <div className="filter-bar__meta">{meta}</div> : null}
    </Card>
  );
}
