import { FileText, Download, Package } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import type { JobArtifact } from "@/lib/types";

interface JobArtifactsTabProps {
  artifacts: JobArtifact[];
}

export function JobArtifactsTab({ artifacts }: JobArtifactsTabProps) {
  if (artifacts.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <EmptyState
          icon={Package}
          title="No artifacts"
          description="This job did not produce any output artifacts."
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-2">
      {artifacts.map((a, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg hover:bg-secondary/50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
              <FileText size={14} className="text-primary" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{a.name}</div>
              <div className="text-[11px] text-muted-foreground">
                {a.size} · {a.type}
              </div>
            </div>
          </div>
          <button className="h-8 w-8 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0">
            <Download size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
