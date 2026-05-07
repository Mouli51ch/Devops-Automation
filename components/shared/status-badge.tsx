import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  completed: "bg-[color:var(--color-success)]/10 text-[color:var(--color-success)] border border-[color:var(--color-success)]/30",
  healthy: "bg-[color:var(--color-success)]/10 text-[color:var(--color-success)] border border-[color:var(--color-success)]/30",
  active: "bg-[color:var(--color-success)]/10 text-[color:var(--color-success)] border border-[color:var(--color-success)]/30",
  running: "bg-accent/10 text-accent border border-accent/30 animate-pulse",
  failed: "bg-destructive/10 text-destructive border border-destructive/30",
  down: "bg-destructive/10 text-destructive border border-destructive/30",
  queued: "bg-primary/15 text-primary border border-primary/30",
  retrying: "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border border-[color:var(--color-warning)]/30",
  warning: "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border border-[color:var(--color-warning)]/30",
  degraded: "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border border-[color:var(--color-warning)]/30",
  idle: "bg-muted text-muted-foreground border border-border",
  scheduled: "bg-primary/15 text-primary border border-primary/30",
  info: "bg-primary/15 text-primary border border-primary/30",
  critical: "bg-destructive/10 text-destructive border border-destructive/30",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize",
        statusStyles[status.toLowerCase()] ?? "bg-muted text-muted-foreground border border-border",
        className,
      )}
    >
      {status}
    </span>
  );
}
