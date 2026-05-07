"use client";

import { useState, useMemo } from "react";
import { Search, Inbox } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import type { LogEntry } from "@/lib/types";

const levelColor: Record<LogEntry["level"], string> = {
  INFO: "text-muted-foreground",
  WARN: "text-[color:var(--color-warning)]",
  ERROR: "text-destructive",
  FATAL: "text-destructive font-bold",
};

interface JobLogsTabProps {
  logs: LogEntry[];
}

export function JobLogsTab({ logs }: JobLogsTabProps) {
  const [level, setLevel] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (level !== "all" && log.level !== level) return false;
      if (search && !log.message.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [logs, level, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs..."
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-[140px] h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            <SelectItem value="INFO">INFO</SelectItem>
            <SelectItem value="WARN">WARN</SelectItem>
            <SelectItem value="ERROR">ERROR</SelectItem>
            <SelectItem value="FATAL">FATAL</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState icon={Inbox} title="No log entries" description="Try changing the filter." />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="font-mono text-xs max-h-[480px] overflow-auto">
            {filtered.map((log, i) => (
              <div
                key={i}
                className="flex gap-3 px-4 py-1.5 border-b border-border/30 last:border-0 hover:bg-secondary/30"
              >
                <span className="text-muted-foreground shrink-0 tabular-nums text-[11px]">
                  {new Date(log.timestamp).toISOString().slice(11, 19)}
                </span>
                <span className={`shrink-0 w-12 ${levelColor[log.level]} text-[11px] font-bold`}>
                  {log.level}
                </span>
                <span className={`${levelColor[log.level]} text-[11px] break-all`}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
