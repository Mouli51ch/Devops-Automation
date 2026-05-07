"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, AlertTriangle, AlertCircle, Info, CheckCheck } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useJobStore } from "@/lib/job-store";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AlertNotification, AlertSeverity } from "@/lib/types";

const severityIcon: Record<AlertSeverity, React.ReactNode> = {
  critical: <AlertTriangle size={14} className="text-destructive" />,
  warning: <AlertCircle size={14} className="text-[color:var(--color-warning)]" />,
  info: <Info size={14} className="text-primary" />,
};

const severityBar: Record<AlertSeverity, string> = {
  critical: "bg-destructive",
  warning: "bg-[color:var(--color-warning)]",
  info: "bg-primary",
};

export function NotificationPopover() {
  const { alerts, unreadAlertCount, unreadCriticalCount, markAlertRead, markAllAlertsRead } =
    useJobStore();
  const [open, setOpen] = useState(false);
  const recent = alerts.slice(0, 5);

  const handleAlertClick = (alertId: string) => {
    markAlertRead(alertId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="h-9 w-9 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors relative"
          aria-label={`Notifications (${unreadAlertCount} unread)`}
        >
          <Bell size={18} />
          {unreadAlertCount > 0 && (
            <span
              className={cn(
                "absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white px-1",
                unreadCriticalCount > 0 ? "bg-destructive" : "bg-primary",
              )}
            >
              {unreadAlertCount}
            </span>
          )}
          {unreadCriticalCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full bg-destructive animate-ping opacity-60" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[380px] p-0 bg-card border-border">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h4 className="text-sm font-semibold">Alerts</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {unreadAlertCount > 0
                ? `${unreadAlertCount} unread${unreadCriticalCount > 0 ? ` · ${unreadCriticalCount} critical` : ""}`
                : "All caught up"}
            </p>
          </div>
          {unreadAlertCount > 0 && (
            <button
              onClick={markAllAlertsRead}
              className="flex items-center gap-1 text-[11px] text-primary hover:underline"
            >
              <CheckCheck size={11} />
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-[440px] overflow-auto">
          {recent.map((alert) => (
            <AlertItem key={alert.id} alert={alert} onAction={handleAlertClick} />
          ))}
        </div>
        <div className="p-3 border-t border-border bg-secondary/30">
          <Link
            href="/alerts"
            onClick={() => setOpen(false)}
            className="text-xs font-semibold text-primary hover:underline flex items-center justify-center gap-1.5"
          >
            See all alerts →
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface AlertItemProps {
  alert: AlertNotification;
  onAction: (id: string) => void;
}

function AlertItem({ alert, onAction }: AlertItemProps) {
  return (
    <div
      className={cn(
        "relative flex gap-3 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-secondary/40 transition-colors",
        !alert.read && "bg-destructive/[0.03]",
      )}
    >
      {!alert.read && (
        <div
          className={cn(
            "absolute left-0 top-0 bottom-0 w-0.5",
            severityBar[alert.severity],
          )}
        />
      )}
      <div className="shrink-0 pt-0.5">{severityIcon[alert.severity]}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <div className="text-xs font-semibold leading-tight">{alert.title}</div>
          {!alert.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1" />
          )}
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 mb-2">
          {alert.message}
        </p>
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10px] text-muted-foreground">
            <span className="font-mono text-accent/80">{alert.source}</span>
            <span className="mx-1.5">·</span>
            <span>{formatRelative(alert.timestamp)}</span>
          </div>
          {alert.action && (
            <Link
              href={alert.action.href}
              onClick={() => onAction(alert.id)}
              className="text-[10px] font-semibold text-primary hover:underline shrink-0"
            >
              {alert.action.label} →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
