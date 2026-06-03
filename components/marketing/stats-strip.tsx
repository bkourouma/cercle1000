import { cn } from "@/lib/utils";

type StatsStripProps = {
  className?: string;
  items: Array<{
    label: string;
    value: string;
  }>;
};

export function StatsStrip({ className, items }: StatsStripProps) {
  return (
    <div className={cn("stats-strip", className)}>
      {items.map((item) => (
        <div key={item.label} className="stats-strip__item">
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
