"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { OpenClawSkill } from "@/lib/types";

interface SkillLogModalProps {
  skill: OpenClawSkill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SkillLogModal({ skill, open, onOpenChange }: SkillLogModalProps) {
  if (!skill) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="font-mono text-base">{skill.name}</DialogTitle>
          <DialogDescription>Recent invocation logs — last {skill.recentLogs.length} entries.</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-border bg-background font-mono text-xs max-h-[360px] overflow-auto p-3 space-y-1">
          {skill.recentLogs.map((line, i) => (
            <div key={i} className="text-muted-foreground hover:text-foreground">
              {line}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
