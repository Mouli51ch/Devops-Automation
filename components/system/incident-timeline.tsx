import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { Incident, IncidentSeverity } from "@/lib/types";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const severityIcon: Record<IncidentSeverity, React.ReactNode> = {
  critical: <AlertTriangle size={14} className="text-destructive" />,
  warning: <AlertTriangle size={14} className="text-[color:var(--color-warning)]" />,
  info: <Info size={14} className="text-primary" />,
};

const severityBorder: Record<IncidentSeverity, string> = {
  critical: "border-destructive/40",
  warning: "border-[color:var(--color-warning)]/40",
  info: "border-primary/40",
};

const severityLabel: Record<IncidentSeverity, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  warning:
    "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border-[color:var(--color-warning)]/30",
  info: "bg-primary/10 text-primary border-primary/30",
};

interface IncidentTimelineProps {
  incidents: Incident[];
}

export function IncidentTimeline({ incidents }: IncidentTimelineProps) {
  if (incidents.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto mb-2 text-[color:var(--color-success)]" size={24} />
        <p className="text-sm text-muted-foreground">No incidents reported.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Recent incidents</h3>
        <span className="text-[11px] text-muted-foreground">{incidents.length} total</span>
      </div>
      <div className="space-y-3">
        {incidents.map((inc) => (
          <div
            key={inc.id}
            className={cn("rounded-lg border-l-2 bg-secondary/30 pl-4 pr-3 py-3", severityBorder[inc.severity])}
          >
            <div className="flex items-start justify-between gap-3 mb-1 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                {severityIcon[inc.severity]}
                <span className="text-sm font-semibold truncate">{inc.service}</span>
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider",
                    severityLabel[inc.severity],
                  )}
                >
                  {inc.severity}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">
                {formatRelative(inc.occurredAt)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-1">{inc.description}</p>
            {inc.resolvedAt ? (
              <div className="text-[11px] text-[color:var(--color-success)] flex items-start gap-1 mt-1">
                <CheckCircle2 size={11} className="mt-0.5 shrink-0" />
                <span>Resolved · {inc.resolution}</span>
              </div>
            ) : (
              <div className="text-[11px] text-[color:var(--color-warning)] font-medium mt-1">
                ● Ongoing
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
