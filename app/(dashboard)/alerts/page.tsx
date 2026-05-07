"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, AlertCircle, Info, CheckCheck, BellOff } from "lucide-react";
import { useJobStore } from "@/lib/job-store";
import { formatRelative, formatDateTime } from "@/lib/format";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { AlertNotification, AlertSeverity } from "@/lib/types";

const severityIcon: Record<AlertSeverity, React.ReactNode> = {
  critical: <AlertTriangle size={18} className="text-destructive" />,
  warning: <AlertCircle size={18} className="text-[color:var(--color-warning)]" />,
  info: <Info size={18} className="text-primary" />,
};

const severityStyle: Record<AlertSeverity, { border: string; bg: string; label: string }> = {
  critical: {
    border: "border-l-destructive",
    bg: "bg-destructive/[0.04]",
    label: "bg-destructive/10 text-destructive border-destructive/30",
  },
  warning: {
    border: "border-l-[color:var(--color-warning)]",
    bg: "bg-[color:var(--color-warning)]/[0.04]",
    label:
      "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border-[color:var(--color-warning)]/30",
  },
  info: {
    border: "border-l-primary",
    bg: "bg-primary/[0.03]",
    label: "bg-primary/10 text-primary border-primary/30",
  },
};

type Filter = "all" | "unread" | AlertSeverity;

export default function AlertsPage() {
  const { alerts, unreadAlertCount, unreadCriticalCount, markAlertRead, markAllAlertsRead } =
    useJobStore();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    let result = [...alerts];
    if (filter === "unread") result = result.filter((a) => !a.read);
    else if (filter !== "all") result = result.filter((a) => a.severity === filter);
    return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [alerts, filter]);

  const counts = useMemo(() => {
    const byS: Record<AlertSeverity, number> = { critical: 0, warning: 0, info: 0 };
    for (const a of alerts) byS[a.severity]++;
    return byS;
  }, [alerts]);

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Alerts</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Notifications from OpenClaw skills watching your infrastructure around the clock.
          </p>
        </div>
        {unreadAlertCount > 0 && (
          <button
            onClick={markAllAlertsRead}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-secondary transition-colors"
          >
            <CheckCheck size={14} />
            Mark all as read
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryCard
          label="Unread"
          value={unreadAlertCount}
          tone={unreadAlertCount > 0 ? "primary" : "muted"}
        />
        <SummaryCard
          label="Critical"
          value={counts.critical}
          tone={unreadCriticalCount > 0 ? "destructive" : "muted"}
          pulse={unreadCriticalCount > 0}
        />
        <SummaryCard label="Warning" value={counts.warning} tone="warning" />
        <SummaryCard label="Info" value={counts.info} tone="primary" />
      </div>

      <div className="flex items-center gap-3">
        <Select value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <SelectTrigger className="w-[180px] h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All alerts</SelectItem>
            <SelectItem value="unread">Unread only</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="info">Info</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground">
          Showing {filtered.length} of {alerts.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={BellOff}
            title="No alerts match this filter"
            description="Try a different filter or mark all as read."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <AlertRow key={alert.id} alert={alert} onMarkRead={markAlertRead} />
          ))}
        </div>
      )}
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  value: number;
  tone: "primary" | "destructive" | "warning" | "muted";
  pulse?: boolean;
}

function SummaryCard({ label, value, tone, pulse }: SummaryCardProps) {
  const toneClass: Record<SummaryCardProps["tone"], string> = {
    primary: "text-primary",
    destructive: "text-destructive",
    warning: "text-[color:var(--color-warning)]",
    muted: "text-muted-foreground",
  };
  return (
    <div className="rounded-xl border border-border bg-card p-4 relative">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">
        {label}
      </div>
      <div className={cn("text-3xl font-bold tabular-nums", toneClass[tone])}>{value}</div>
      {pulse && value > 0 && (
        <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-destructive animate-pulse" />
      )}
    </div>
  );
}

interface AlertRowProps {
  alert: AlertNotification;
  onMarkRead: (id: string) => void;
}

function AlertRow({ alert, onMarkRead }: AlertRowProps) {
  const s = severityStyle[alert.severity];
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card border-l-4 p-5",
        s.border,
        !alert.read && s.bg,
      )}
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 mt-0.5">{severityIcon[alert.severity]}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h3 className="text-sm font-semibold">{alert.title}</h3>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider",
                s.label,
              )}
            >
              {alert.severity}
            </span>
            {!alert.read && (
              <span className="flex items-center gap-1 text-[10px] font-semibold text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                unread
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">{alert.message}</p>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-[11px] text-muted-foreground flex items-center gap-2">
              <span>
                Source: <span className="font-mono text-accent">{alert.source}</span>
              </span>
              <span>·</span>
              <span title={formatDateTime(alert.timestamp)}>{formatRelative(alert.timestamp)}</span>
            </div>
            <div className="flex items-center gap-2">
              {!alert.read && (
                <button
                  onClick={() => onMarkRead(alert.id)}
                  className="text-[11px] text-muted-foreground hover:text-foreground font-semibold"
                >
                  Mark read
                </button>
              )}
              {alert.action && (
                <Link
                  href={alert.action.href}
                  onClick={() => onMarkRead(alert.id)}
                  className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
                >
                  {alert.action.label} →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
