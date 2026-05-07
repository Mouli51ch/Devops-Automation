"use client";

import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Loader2, Circle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { OpenClawAction } from "@/lib/openclaw-actions";

interface OpenClawActionModalProps {
  action: OpenClawAction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
}

type StepStatus = "pending" | "active" | "completed";

export function OpenClawActionModal({
  action,
  open,
  onOpenChange,
  onComplete,
}: OpenClawActionModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [statuses, setStatuses] = useState<StepStatus[]>([]);

  useEffect(() => {
    if (!open || !action) {
      setCurrentStep(0);
      setStatuses([]);
      return;
    }

    // initialize
    setStatuses(action.steps.map((_, i) => (i === 0 ? "active" : "pending")));
    setCurrentStep(0);

    let cancelled = false;
    let timeoutIds: ReturnType<typeof setTimeout>[] = [];

    const runStep = (index: number) => {
      if (cancelled || !action) return;
      const step = action.steps[index];
      const t = setTimeout(() => {
        if (cancelled) return;
        setStatuses((prev) => {
          const next = [...prev];
          next[index] = "completed";
          if (index + 1 < action.steps.length) next[index + 1] = "active";
          return next;
        });
        if (index + 1 < action.steps.length) {
          setCurrentStep(index + 1);
          runStep(index + 1);
        } else {
          // All steps done — brief pause then notify parent.
          const done = setTimeout(() => {
            if (!cancelled) onComplete();
          }, 500);
          timeoutIds.push(done);
        }
      }, step.durationMs);
      timeoutIds.push(t);
    };

    runStep(0);

    return () => {
      cancelled = true;
      timeoutIds.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, action]);

  if (!action) return null;

  const totalSteps = action.steps.length;
  const completedCount = statuses.filter((s) => s === "completed").length;
  const progress = Math.round((completedCount / totalSteps) * 100);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] p-0 overflow-hidden gap-0 bg-card border-border">
        <div className="relative p-5 border-b border-border">
          {/* Subtle glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 pointer-events-none" />
          <DialogHeader className="relative">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center relative shrink-0">
                <Bot size={20} className="text-accent" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[color:var(--color-success)] border-2 border-card animate-pulse" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <DialogTitle className="text-base font-semibold truncate">
                  {action.title}
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  {action.subtitle} · skill: <span className="font-mono text-accent">{action.skill}</span>
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="px-5 pt-4 pb-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Progress
            </span>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {completedCount}/{totalSteps} · {progress}%
            </span>
          </div>
          <Progress value={progress} className="h-1.5 mb-5" />

          <div className="space-y-1">
            {action.steps.map((step, i) => {
              const status = statuses[i] ?? "pending";
              const Icon = step.icon;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex gap-3 rounded-lg px-3 py-3 transition-colors",
                    status === "active" && "bg-accent/5",
                    status === "completed" && "opacity-90",
                  )}
                >
                  {/* Status icon */}
                  <div className="shrink-0 pt-0.5">
                    {status === "completed" ? (
                      <CheckCircle2 size={16} className="text-[color:var(--color-success)]" />
                    ) : status === "active" ? (
                      <Loader2 size={16} className="text-accent animate-spin" />
                    ) : (
                      <Circle size={16} className="text-muted-foreground/40" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Icon
                        size={12}
                        className={cn(
                          status === "completed"
                            ? "text-[color:var(--color-success)]"
                            : status === "active"
                              ? "text-accent"
                              : "text-muted-foreground/60",
                        )}
                      />
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          status === "pending" && "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground pl-5">{step.detail}</div>
                    {step.command && status !== "pending" && (
                      <div className="mt-1.5 ml-5 inline-block max-w-full">
                        <code className="text-[10px] font-mono text-accent bg-background/60 border border-border rounded px-1.5 py-0.5 inline-block break-all">
                          $ {step.command}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
