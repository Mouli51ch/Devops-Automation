"use client";

import Link from "next/link";
import { CheckCircle2, XCircle, Zap, AlertCircle, Play } from "lucide-react";
import type { Activity } from "@/lib/types";
import { formatRelative } from "@/lib/format";

const iconMap = {
  job_completed: { icon: CheckCircle2, color: "text-[color:var(--color-success)]" },
  job_failed: { icon: XCircle, color: "text-destructive" },
  skill_invoked: { icon: Zap, color: "text-accent" },
  system_alert: { icon: AlertCircle, color: "text-[color:var(--color-warning)]" },
  job_triggered: { icon: Play, color: "text-primary" },
};

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h3 className="text-sm font-semibold">Recent Activity</h3>
        <Link href="/jobs" className="text-[11px] text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="flex-1 overflow-auto space-y-1 -mx-2">
        {activities.map((a) => {
          const { icon: Icon, color } = iconMap[a.type];
          const content = (
            <div className="flex items-start gap-3 px-2 py-2.5 rounded-lg hover:bg-secondary/50 transition-colors">
              <div className={`mt-0.5 shrink-0 ${color}`}>
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-foreground leading-relaxed truncate">{a.message}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {formatRelative(a.timestamp)}
                </p>
              </div>
            </div>
          );
          return a.jobId ? (
            <Link key={a.id} href={`/jobs/${a.jobId}`} className="block">
              {content}
            </Link>
          ) : (
            <div key={a.id}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
