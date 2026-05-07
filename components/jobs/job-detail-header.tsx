"use client";

import Link from "next/link";
import { ArrowLeft, AlertTriangle, Bot, User, Clock } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { formatDuration, formatDateTime } from "@/lib/format";
import type { Job, TriggerSource } from "@/lib/types";

const triggerIcon: Record<TriggerSource, React.ReactNode> = {
  openclaw: <Bot size={11} />,
  manual: <User size={11} />,
  cron: <Clock size={11} />,
};

const triggerStyle: Record<TriggerSource, string> = {
  openclaw: "bg-accent/10 text-accent border-accent/30",
  manual: "bg-primary/10 text-primary border-primary/30",
  cron: "bg-muted text-muted-foreground border-border",
};

interface JobDetailHeaderProps {
  job: Job;
}

export function JobDetailHeader({ job }: JobDetailHeaderProps) {
  return (
    <div className="space-y-4">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={14} />
        Back to jobs
      </Link>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h2 className="text-2xl font-bold tracking-tight">{job.name}</h2>
            <StatusBadge status={job.status} />
          </div>
          <div className="text-xs text-muted-foreground font-mono">{job.id}</div>
        </div>
      </div>

      {job.status === "running" && (
        <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
          <div className="flex items-center justify-between mb-2 text-xs">
            <span className="text-accent font-semibold">In progress...</span>
            <span className="text-muted-foreground">{formatDuration(job.duration)} elapsed</span>
          </div>
          <Progress value={60} className="h-1.5" />
        </div>
      )}

      {job.errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-destructive mb-0.5">Error</div>
              <div className="text-xs text-destructive/90">{job.errorMessage}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 rounded-xl border border-border bg-card p-4">
        <Meta label="Pipeline" value={<span className="font-mono text-xs">{job.pipeline}</span>} />
        <Meta label="Environment" value={<span className="capitalize">{job.environment}</span>} />
        <Meta
          label="Triggered by"
          value={
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${triggerStyle[job.triggeredBy]}`}
            >
              {triggerIcon[job.triggeredBy]}
              {job.triggeredBy}
            </span>
          }
        />
        <Meta label="Duration" value={formatDuration(job.duration)} />
        <Meta label="Started" value={formatDateTime(job.triggeredAt)} />
        <Meta label="Completed" value={job.completedAt ? formatDateTime(job.completedAt) : "—"} />
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
        {label}
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
