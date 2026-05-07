import { CheckCircle2, PlayCircle, XCircle, Clock, RefreshCw, CircleDot } from "lucide-react";
import type { JobEvent } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

const eventIcon: Record<JobEvent["type"], React.ReactNode> = {
  queued: <Clock size={14} className="text-primary" />,
  running: <PlayCircle size={14} className="text-accent" />,
  stage_complete: <CircleDot size={14} className="text-accent" />,
  completed: <CheckCircle2 size={14} className="text-[color:var(--color-success)]" />,
  failed: <XCircle size={14} className="text-destructive" />,
  retrying: <RefreshCw size={14} className="text-[color:var(--color-warning)]" />,
};

interface JobEventsTabProps {
  events: JobEvent[];
}

export function JobEventsTab({ events }: JobEventsTabProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="relative space-y-1">
        {events.map((ev, i) => (
          <div key={i} className="flex gap-4 pb-5 relative">
            {i < events.length - 1 && (
              <div className="absolute left-[11px] top-6 bottom-0 w-[2px] bg-border" />
            )}
            <div className="w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center shrink-0 z-10">
              {eventIcon[ev.type]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{ev.description}</div>
              <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                {formatDateTime(ev.timestamp)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
