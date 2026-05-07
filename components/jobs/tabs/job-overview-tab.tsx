import { CheckCircle2, Circle, XCircle, Loader2 } from "lucide-react";
import type { Job, PipelineStage } from "@/lib/types";
import { mockPipelines } from "@/lib/mock-data";

const stageIcon = {
  completed: <CheckCircle2 size={16} className="text-[color:var(--color-success)]" />,
  running: <Loader2 size={16} className="text-accent animate-spin" />,
  failed: <XCircle size={16} className="text-destructive" />,
  pending: <Circle size={16} className="text-muted-foreground" />,
};

interface JobOverviewTabProps {
  job: Job;
}

export function JobOverviewTab({ job }: JobOverviewTabProps) {
  const pipeline = mockPipelines.find((p) => p.name === job.pipeline);
  const stages: PipelineStage[] = pipeline?.stages ?? [];

  const summary =
    job.status === "completed"
      ? `Job completed successfully in ${Math.round(job.duration / 60)} minutes. All stages passed.`
      : job.status === "failed"
        ? `Job failed after ${Math.round(job.duration / 60)} minutes. ${job.errorMessage ?? ""}`
        : job.status === "running"
          ? `Job is currently executing on the ${job.pipeline} pipeline.`
          : job.status === "queued"
            ? `Job is queued and waiting for an available worker.`
            : `Job is retrying after a previous failure.`;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold mb-2">Execution summary</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold mb-4">Pipeline stages</h3>
        {stages.length === 0 ? (
          <p className="text-xs text-muted-foreground">No stage information available.</p>
        ) : (
          <div className="space-y-3">
            {stages.map((s, i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                {stageIcon[s.status]}
                <div className="flex-1">
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-[11px] text-muted-foreground capitalize">{s.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
