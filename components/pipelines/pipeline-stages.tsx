import { CheckCircle2, Circle, XCircle, Loader2, ArrowRight } from "lucide-react";
import type { PipelineStage } from "@/lib/types";
import { cn } from "@/lib/utils";

const stageStyles: Record<PipelineStage["status"], { icon: React.ReactNode; border: string; bg: string; text: string }> = {
  completed: {
    icon: <CheckCircle2 size={14} />,
    border: "border-[color:var(--color-success)]/30",
    bg: "bg-[color:var(--color-success)]/10",
    text: "text-[color:var(--color-success)]",
  },
  running: {
    icon: <Loader2 size={14} className="animate-spin" />,
    border: "border-accent/30",
    bg: "bg-accent/10",
    text: "text-accent",
  },
  failed: {
    icon: <XCircle size={14} />,
    border: "border-destructive/30",
    bg: "bg-destructive/10",
    text: "text-destructive",
  },
  pending: {
    icon: <Circle size={14} />,
    border: "border-border",
    bg: "bg-muted/30",
    text: "text-muted-foreground",
  },
};

interface PipelineStagesProps {
  stages: PipelineStage[];
  compact?: boolean;
}

export function PipelineStages({ stages, compact = false }: PipelineStagesProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {stages.map((stage, i) => {
        const s = stageStyles[stage.status];
        return (
          <div key={i} className="flex items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border",
                s.border,
                s.bg,
                s.text,
                compact ? "px-2 py-1" : "px-3 py-1.5",
              )}
            >
              {s.icon}
              <span className={cn("font-medium capitalize", compact ? "text-[10px]" : "text-xs")}>
                {stage.name}
              </span>
            </div>
            {i < stages.length - 1 && <ArrowRight size={12} className="text-muted-foreground shrink-0" />}
          </div>
        );
      })}
    </div>
  );
}
