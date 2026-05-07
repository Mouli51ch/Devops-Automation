"use client";

import { useState } from "react";
import { Play, ChevronDown, ChevronUp } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { StatusBadge } from "@/components/shared/status-badge";
import { PipelineStages } from "./pipeline-stages";
import { formatRelative } from "@/lib/format";
import type { Pipeline } from "@/lib/types";

interface PipelineCardProps {
  pipeline: Pipeline;
}

export function PipelineCard({ pipeline }: PipelineCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h3 className="font-semibold text-base font-mono">{pipeline.name}</h3>
            <StatusBadge status={pipeline.lastRunStatus} />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold capitalize">
              {pipeline.environment}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{pipeline.description}</p>
        </div>
        <button
          className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/30 text-primary flex items-center justify-center hover:bg-primary/20 transition-colors shrink-0"
          aria-label="Run pipeline"
        >
          <Play size={14} />
        </button>
      </div>

      <div className="mb-4 pb-4 border-b border-border">
        <PipelineStages stages={pipeline.stages} compact />
      </div>

      <div className="grid grid-cols-3 gap-3 text-[11px] mb-3">
        <div>
          <div className="text-muted-foreground mb-0.5">Total runs</div>
          <div className="font-semibold tabular-nums">{pipeline.totalRuns}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Success rate</div>
          <div className="font-semibold tabular-nums">{pipeline.successRate}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Last run</div>
          <div className="font-semibold">{formatRelative(pipeline.lastRun)}</div>
        </div>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="flex items-center gap-1 text-[11px] text-primary hover:underline">
          {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {open ? "Hide" : "Show"} full stage flow
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4">
          <PipelineStages stages={pipeline.stages} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
