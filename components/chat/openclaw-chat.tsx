"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Sparkles } from "lucide-react";
import { ChatBubble } from "./chat-bubble";
import { ChatInput } from "./chat-input";
import { OpenClawActionModal } from "./openclaw-action-modal";
import {
  buildAction,
  detectIntent,
  extractPipeline,
  generateJobName,
  isAffirmative,
  type ActionContext,
  type OpenClawAction,
} from "@/lib/openclaw-actions";
import { useJobStore } from "@/lib/job-store";
import type { ChatMessage, Job, ReasoningStep } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OpenClawChatProps {
  fullPage?: boolean;
  /** If set and chat is empty on mount, auto-send this message. */
  prefill?: string;
}

const starterPrompts = [
  "run the staging validator",
  "why is the development branch broken?",
  "give me a status report",
  "are all services healthy?",
];

export function OpenClawChat({ fullPage = false, prefill }: OpenClawChatProps) {
  const {
    createJob,
    chatMessages,
    appendChatMessage,
    lastFollowUp,
    setLastFollowUp,
  } = useJobStore();
  const [isThinking, setIsThinking] = useState(false);
  const [pendingAction, setPendingAction] = useState<OpenClawAction | null>(null);
  const [actionOpen, setActionOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Track which prefill value we already auto-sent, by value. This lets a
  // fresh alert click (different ?ask=...) re-trigger, but revisiting the
  // same URL won't duplicate-send.
  const sentPrefillRef = useRef<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isThinking]);

  // Auto-send a prefilled message (from /chat?ask=... or alert links).
  // Fires when the prefill value changes and we're not mid-action. No longer
  // gated on chat being empty — alert clicks must always take effect even if
  // the user has prior messages.
  useEffect(() => {
    if (!prefill) return;
    if (sentPrefillRef.current === prefill) return;
    if (isThinking) return;
    sentPrefillRef.current = prefill;
    const t = setTimeout(() => handleSend(prefill), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill, isThinking]);

  const handleSend = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    appendChatMessage(userMsg);

    // Context-aware intent resolution: if the user is saying yes/fix it/go
    // ahead AND the previous agent message offered a follow-up, use that
    // instead of running the keyword classifier against the short reply.
    const affirmative = isAffirmative(text);
    const useFollowUp = affirmative && lastFollowUp !== null;
    const resolvedIntent = useFollowUp ? lastFollowUp!.intent : detectIntent(text);

    // Clear any pending follow-up immediately so we don't re-trigger it.
    if (lastFollowUp) setLastFollowUp(null);

    const actionContext: ActionContext = {
      intent: resolvedIntent,
      branch: useFollowUp ? lastFollowUp!.branch : undefined,
      pipeline: useFollowUp ? lastFollowUp!.pipeline : undefined,
      failedJobId: useFollowUp ? lastFollowUp!.failedJobId : undefined,
    };

    // For intents that actually spawn a pipeline run, create the job now so
    // it appears immediately in /jobs and the chat response can link to a
    // real ID that the store will animate queued → running → completed.
    let createdJob: Job | null = null;
    if (resolvedIntent === "trigger_job") {
      const pipeline = actionContext.pipeline ?? extractPipeline(text);
      createdJob = createJob({
        name: generateJobName(text, pipeline),
        pipeline,
        environment: "staging",
        triggeredBy: "openclaw",
        reasoning: buildOpenClawReasoning(text, pipeline),
      });
    } else if (resolvedIntent === "apply_fix") {
      const branch = actionContext.branch ?? "development";
      createdJob = createJob({
        name: `Fix: ${branch} branch — CI re-run`,
        pipeline: "test-suite",
        environment: "staging",
        triggeredBy: "openclaw",
        reasoning: buildApplyFixReasoning(text, branch),
        invocationCommand: `triggerJob.sh --pipeline=test-suite --env=staging --branch=${branch}`,
      });
    }

    if (createdJob) actionContext.jobId = createdJob.id;

    const action = buildAction(text, actionContext);
    setPendingAction(action);
    setActionOpen(true);
    setIsThinking(true);
  };

  const handleActionComplete = () => {
    if (!pendingAction) return;
    const agentMsg: ChatMessage = {
      id: `msg-${Date.now()}-agent`,
      role: "agent",
      content: pendingAction.response,
      timestamp: new Date().toISOString(),
      skillUsed: pendingAction.skill,
    };
    appendChatMessage(agentMsg);
    // Remember this action's follow-up so the next message can consume it.
    setLastFollowUp(pendingAction.followUp ?? null);
    setIsThinking(false);
    setActionOpen(false);
    setPendingAction(null);
  };

  const isEmpty = chatMessages.length === 0 && !isThinking;

  return (
    <div className={cn("flex flex-col h-full", fullPage ? "" : "")}>
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
        <div className="w-9 h-9 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center">
          <Bot size={16} className="text-accent" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">OpenClaw Agent</span>
            <span className="flex items-center gap-1 text-[10px] text-[color:var(--color-success)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-success)] animate-pulse" />
              online
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground">via Telegram · 6 skills loaded</div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-5 bg-background">
        {isEmpty && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12 px-4">
            <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center">
              <Sparkles size={22} className="text-accent" />
            </div>
            <div className="max-w-sm">
              <h3 className="text-sm font-semibold mb-1.5">Ask OpenClaw anything</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Trigger jobs, diagnose failing branches, read logs, or check service health — all in plain English.
                OpenClaw picks the right skill and shows you exactly what it&apos;s doing.
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full max-w-xs pt-2">
              {starterPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => handleSend(p)}
                  disabled={isThinking}
                  className="text-left text-xs px-3 py-2 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-accent/40 transition-colors disabled:opacity-50"
                >
                  <span className="text-accent mr-1.5">›</span>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}

        {isThinking && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
              <Bot size={14} className="text-accent" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="text-[11px] font-semibold mb-1">OpenClaw</div>
              <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-4 py-2.5 w-48 relative overflow-hidden shimmer">
                <span className="text-xs text-muted-foreground">Working...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} disabled={isThinking} />

      <OpenClawActionModal
        action={pendingAction}
        open={actionOpen}
        onOpenChange={(v) => {
          if (!v && isThinking && pendingAction) {
            handleActionComplete();
          } else {
            setActionOpen(v);
          }
        }}
        onComplete={handleActionComplete}
      />
    </div>
  );
}

function buildOpenClawReasoning(userText: string, pipeline: string): ReasoningStep[] {
  const nowIso = new Date().toISOString();
  return [
    {
      label: "You (Chat)",
      description: `"${userText}"`,
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "OpenClaw Agent",
      description: "Parsed intent, selected triggerJob.sh skill",
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Skill: triggerJob.sh",
      description: `Executed POST /trigger on MCP Hub (pipeline=${pipeline})`,
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "MCP Hub Backend",
      description: "Job state written to MongoDB",
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Queue",
      description: "Worker picking up the job",
      timestamp: nowIso,
      status: "active",
    },
  ];
}

function buildApplyFixReasoning(userText: string, branch: string): ReasoningStep[] {
  const nowIso = new Date().toISOString();
  return [
    {
      label: "You (Chat)",
      description: `"${userText}"`,
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "OpenClaw Agent",
      description: "Resumed context from previous diagnosis — matched affirmative follow-up",
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Skill: analyzeError.js",
      description: "Produced patch: restore SESSION_SECRET in ci.yml",
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Git commit + push",
      description: `fix: restore SESSION_SECRET → origin/${branch}`,
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Skill: triggerJob.sh",
      description: `Re-running test-suite on ${branch}`,
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "MCP Hub Backend",
      description: "Job state written to MongoDB",
      timestamp: nowIso,
      status: "completed",
    },
    {
      label: "Queue",
      description: "Worker picking up the job",
      timestamp: nowIso,
      status: "active",
    },
  ];
}
