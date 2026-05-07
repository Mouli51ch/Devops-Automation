import { Server, Database, Bot, Monitor, HelpCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import type { SystemService } from "@/lib/types";

const iconMap: Record<string, LucideIcon> = {
  Server,
  Database,
  Bot,
  Monitor,
};

interface ServiceStatusCardProps {
  service: SystemService;
}

export function ServiceStatusCard({ service }: ServiceStatusCardProps) {
  const Icon = iconMap[service.icon] ?? HelpCircle;
  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
            <Icon size={16} className="text-primary" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{service.name}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Service
            </div>
          </div>
        </div>
        <StatusBadge status={service.status} />
      </div>

      <div className="grid grid-cols-3 gap-3 text-[11px] pb-4 border-b border-border">
        <div>
          <div className="text-muted-foreground mb-0.5">Latency</div>
          <div className="font-semibold tabular-nums">{service.latency}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Uptime</div>
          <div className="font-semibold tabular-nums">{service.uptime}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Errors</div>
          <div className="font-semibold tabular-nums">{service.errorRate}</div>
        </div>
      </div>

      {service.metadata && (
        <div className="pt-3 space-y-1.5">
          {Object.entries(service.metadata).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between text-[11px] gap-3">
              <span className="text-muted-foreground capitalize truncate">{k}</span>
              <span className="font-mono font-medium truncate text-right">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
