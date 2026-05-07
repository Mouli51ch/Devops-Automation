"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SystemService } from "@/lib/types";

interface SystemHealthSummaryProps {
  services: SystemService[];
}

const dotColor: Record<string, string> = {
  healthy: "bg-[color:var(--color-success)]",
  degraded: "bg-[color:var(--color-warning)]",
  down: "bg-destructive",
};

export function SystemHealthSummary({ services }: SystemHealthSummaryProps) {
  return (
    <Link
      href="/system"
      className="rounded-xl border border-border bg-card p-5 block hover:border-primary/30 transition-colors"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">System Health</h3>
        <ArrowRight size={14} className="text-muted-foreground" />
      </div>
      <div className="space-y-2.5">
        {services.map((s) => (
          <div key={s.id} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2 h-2 rounded-full ${dotColor[s.status]} shrink-0`} />
              <span className="font-medium truncate">{s.name}</span>
            </div>
            <span className="text-muted-foreground tabular-nums">{s.latency}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}
