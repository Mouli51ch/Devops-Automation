"use client";

import Link from "next/link";
import { Bot, User, Clock } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDuration, formatRelative } from "@/lib/format";
import type { Job, TriggerSource } from "@/lib/types";

interface JobsTableProps {
  jobs: Job[];
}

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

export function JobsTable({ jobs }: JobsTableProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/40">
            <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-left px-4 py-3 font-semibold">Job ID</th>
              <th className="text-left px-4 py-3 font-semibold">Name</th>
              <th className="text-left px-4 py-3 font-semibold">Trigger</th>
              <th className="text-left px-4 py-3 font-semibold">Pipeline</th>
              <th className="text-left px-4 py-3 font-semibold">Duration</th>
              <th className="text-left px-4 py-3 font-semibold">When</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/jobs/${job.id}`}
                    className="font-mono text-xs text-primary hover:underline"
                  >
                    {job.id}
                  </Link>
                </td>
                <td className="px-4 py-3 font-medium">
                  <Link href={`/jobs/${job.id}`} className="hover:text-primary">
                    {job.name}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${triggerStyle[job.triggeredBy]}`}
                  >
                    {triggerIcon[job.triggeredBy]}
                    {job.triggeredBy}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                  {job.pipeline}
                </td>
                <td className="px-4 py-3 text-muted-foreground tabular-nums">
                  {formatDuration(job.duration)}
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {formatRelative(job.triggeredAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/jobs/${job.id}`}
            className="block rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="font-semibold text-sm truncate">{job.name}</div>
              <StatusBadge status={job.status} />
            </div>
            <div className="text-[11px] text-muted-foreground font-mono mb-2">{job.id}</div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-wrap">
              <span>{job.pipeline}</span>
              <span>·</span>
              <span>{formatDuration(job.duration)}</span>
              <span>·</span>
              <span>{formatRelative(job.triggeredAt)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
