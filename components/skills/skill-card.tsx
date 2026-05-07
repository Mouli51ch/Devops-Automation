"use client";

import { Terminal, Code2, FileText } from "lucide-react";
import { SkillStatusBadge } from "./skill-status-badge";
import { formatRelative } from "@/lib/format";
import type { OpenClawSkill } from "@/lib/types";

interface SkillCardProps {
  skill: OpenClawSkill;
  onViewLogs: (skill: OpenClawSkill) => void;
}

export function SkillCard({ skill, onViewLogs }: SkillCardProps) {
  const Icon = skill.type === "shell" ? Terminal : Code2;
  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
            <Icon size={16} className="text-accent" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-mono font-semibold truncate">{skill.name}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              {skill.type}
            </div>
          </div>
        </div>
        <SkillStatusBadge status={skill.status} />
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-4 flex-1">
        {skill.description}
      </p>

      <div className="grid grid-cols-2 gap-3 mb-4 text-[11px]">
        <div>
          <div className="text-muted-foreground mb-0.5">Last invoked</div>
          <div className="font-medium">{formatRelative(skill.lastInvoked)}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Executions</div>
          <div className="font-medium tabular-nums">{skill.executionCount}</div>
        </div>
      </div>

      {skill.cronSchedule && (
        <div className="mb-3 text-[10px] font-mono text-muted-foreground bg-secondary/40 rounded px-2 py-1 inline-block w-fit">
          cron: {skill.cronSchedule}
        </div>
      )}

      <button
        onClick={() => onViewLogs(skill)}
        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-secondary transition-colors"
      >
        <FileText size={12} />
        View Logs
      </button>
    </div>
  );
}
