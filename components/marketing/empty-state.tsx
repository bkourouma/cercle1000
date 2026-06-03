import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  action?: ReactNode;
  description: string;
  title: string;
};

export function EmptyState({ action, description, title }: EmptyStateProps) {
  return (
    <Card className="empty-state" variant="glass">
      <h3>{title}</h3>
      <p className="muted">{description}</p>
      {action}
    </Card>
  );
}
