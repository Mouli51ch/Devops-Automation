import type { ReasoningStep, TriggerSource } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

interface JobReasoningTabProps {
  reasoning: ReasoningStep[];
  triggeredBy: TriggerSource;
}

const dotColor: Record<ReasoningStep["status"], string> = {
  completed: "bg-[color:var(--color-success)]",
  active: "bg-[color:var(--color-warning)] animate-pulse",
  pending: "bg-muted",
};

export function JobReasoningTab({ reasoning, triggeredBy }: JobReasoningTabProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-5">
        <h3 className="text-sm font-semibold mb-1">Execution trace</h3>
        <p className="text-xs text-muted-foreground">
          {triggeredBy === "openclaw"
            ? "OpenClaw interpreted the command, picked the right skill, and executed it."
            : triggeredBy === "cron"
              ? "Scheduled execution triggered this pipeline run."
              : "Triggered from the dashboard UI."}
        </p>
      </div>

      <div className="relative space-y-1">
        {reasoning.map((step, i) => (
          <div key={i} className="flex gap-4 pb-5 relative">
            {i < reasoning.length - 1 && (
              <div className="absolute left-[7px] top-5 bottom-0 w-[2px] bg-border" />
            )}
            <div
              className={`w-4 h-4 rounded-full ${dotColor[step.status]} shrink-0 mt-1 border-2 border-card relative z-10`}
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold mb-0.5">{step.label}</div>
              <div className="text-xs text-muted-foreground mb-1">{step.description}</div>
              <div className="text-[10px] text-muted-foreground/70 font-mono">
                {formatDateTime(step.timestamp)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
