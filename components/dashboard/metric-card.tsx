import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning";
}

const accentMap: Record<string, string> = {
  primary: "bg-primary/10 text-primary border-primary/30",
  accent: "bg-accent/10 text-accent border-accent/30",
  success:
    "bg-[color:var(--color-success)]/10 text-[color:var(--color-success)] border-[color:var(--color-success)]/30",
  warning:
    "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border-[color:var(--color-warning)]/30",
};

export function MetricCard({ title, value, trend, icon: Icon, accent = "primary" }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${accentMap[accent]}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight tabular-nums">{value}</div>
      {trend && <div className="text-xs text-muted-foreground mt-1">{trend}</div>}
    </div>
  );
}
