import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SkillStatus } from "@/lib/types";

const styles: Record<SkillStatus, string> = {
  active:
    "bg-[color:var(--color-success)]/10 text-[color:var(--color-success)] border-[color:var(--color-success)]/30",
  idle: "bg-muted text-muted-foreground border-border",
  scheduled: "bg-primary/10 text-primary border-primary/30",
};

interface SkillStatusBadgeProps {
  status: SkillStatus;
  className?: string;
}

export function SkillStatusBadge({ status, className }: SkillStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize",
        styles[status],
        className,
      )}
    >
      {status === "scheduled" ? (
        <Clock size={10} />
      ) : (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            status === "active"
              ? "bg-[color:var(--color-success)] animate-pulse"
              : "bg-muted-foreground",
          )}
        />
      )}
      {status}
    </span>
  );
}
