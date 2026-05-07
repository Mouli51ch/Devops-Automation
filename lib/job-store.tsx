"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { mockJobs, mockActivities } from "./mock-data";
import { mockAlerts } from "./alerts-data";
import type { FollowUp } from "./openclaw-actions";
import type {
  Activity,
  AlertNotification,
  ChatMessage,
  DashboardMetrics,
  Job,
  JobEvent,
  LogEntry,
  ReasoningStep,
  TriggerSource,
} from "./types";

interface CreateJobInput {
  name: string;
  pipeline: string;
  environment: string;
  triggeredBy: TriggerSource;
  reasoning: ReasoningStep[];
  invocationCommand?: string;
}

interface JobStoreValue {
  jobs: Job[];
  activities: Activity[];
  chatMessages: ChatMessage[];
  lastFollowUp: FollowUp | null;
  alerts: AlertNotification[];
  unreadAlertCount: number;
  unreadCriticalCount: number;
  createJob: (input: CreateJobInput) => Job;
  getJob: (id: string) => Job | undefined;
  appendChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  setLastFollowUp: (followUp: FollowUp | null) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  metrics: DashboardMetrics;
}

const JobStoreContext = createContext<JobStoreValue | null>(null);

// Lifecycle timeline for a new job — delays are relative to createJob().
// Designed so the professor has ~28s to click around while it executes.
interface LifecycleEntry {
  delayMs: number;
  status?: Job["status"];
  completedNow?: boolean;
  logLines: { level: LogEntry["level"]; message: string }[];
  event?: Omit<JobEvent, "timestamp">;
  artifactsNow?: { name: string; size: string; type: string }[];
  finalActivity?: boolean;
}

function buildLifecycle(pipeline: string): LifecycleEntry[] {
  return [
    {
      delayMs: 3000,
      status: "running",
      logLines: [
        { level: "INFO", message: "Worker picked up job from queue" },
        { level: "INFO", message: "Stage 1/3: preflight checks" },
        { level: "INFO", message: "Verifying environment variables" },
      ],
      event: { description: "Execution started", type: "running" },
    },
    {
      delayMs: 6000,
      logLines: [
        { level: "INFO", message: "Checking dependency availability" },
        { level: "INFO", message: "Connecting to upstream services" },
      ],
    },
    {
      delayMs: 9000,
      logLines: [
        { level: "INFO", message: "Preflight checks passed (4.8s)" },
        { level: "INFO", message: `Stage 2/3: executing ${pipeline}` },
        { level: "INFO", message: "Pulling base image" },
      ],
      event: { description: "Stage 1 complete: preflight checks", type: "stage_complete" },
    },
    {
      delayMs: 12000,
      logLines: [
        { level: "INFO", message: "Base image ready" },
        { level: "INFO", message: "Installing project dependencies" },
      ],
    },
    {
      delayMs: 15000,
      logLines: [
        { level: "INFO", message: "Dependencies installed (28 packages)" },
        { level: "INFO", message: "Running build step" },
      ],
    },
    {
      delayMs: 18000,
      logLines: [
        { level: "INFO", message: "Build complete" },
        { level: "INFO", message: "Running test suite" },
        { level: "INFO", message: "48 tests discovered" },
      ],
    },
    {
      delayMs: 21000,
      logLines: [
        { level: "INFO", message: "Tests passed: 48/48" },
        { level: "INFO", message: `Stage 2/3: main task complete (12.1s)` },
      ],
      event: { description: `Stage 2 complete: ${pipeline}`, type: "stage_complete" },
    },
    {
      delayMs: 24000,
      logLines: [
        { level: "INFO", message: "Stage 3/3: finalizing artifacts" },
        { level: "INFO", message: "Collecting build output" },
        { level: "INFO", message: "Uploading to object storage" },
      ],
    },
    {
      delayMs: 28000,
      status: "completed",
      completedNow: true,
      logLines: [
        { level: "INFO", message: "Artifacts uploaded to s3://mcp-hub-artifacts/" },
        { level: "INFO", message: "Stage 3/3: finalization complete (3.2s)" },
        { level: "INFO", message: "Job completed successfully" },
        { level: "INFO", message: "Notifying Telegram channel" },
      ],
      event: { description: "Job completed", type: "completed" },
      artifactsNow: [
        { name: "build-output.log", size: "142 KB", type: "log" },
        { name: "test-report.xml", size: "38 KB", type: "junit" },
        { name: "coverage.html", size: "264 KB", type: "html" },
      ],
      finalActivity: true,
    },
  ];
}

export function JobStoreProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [activities, setActivities] = useState<Activity[]>(mockActivities);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [lastFollowUp, setLastFollowUp] = useState<FollowUp | null>(null);
  const [alerts, setAlerts] = useState<AlertNotification[]>(mockAlerts);
  const counterRef = useRef(mockJobs.length);

  const createJob = useCallback((input: CreateJobInput): Job => {
    counterRef.current += 1;
    const id = `job-${String(counterRef.current).padStart(3, "0")}`;
    const nowIso = new Date().toISOString();
    const cmd =
      input.invocationCommand ??
      `triggerJob.sh --pipeline=${input.pipeline} --env=${input.environment}`;

    const newJob: Job = {
      id,
      name: input.name,
      status: "queued",
      triggeredBy: input.triggeredBy,
      triggeredAt: nowIso,
      duration: 0,
      pipeline: input.pipeline,
      environment: input.environment,
      logs: [
        { timestamp: nowIso, level: "INFO", message: `${id} received by MCP Hub Backend` },
        { timestamp: nowIso, level: "INFO", message: `Invoked via: ${cmd}` },
        { timestamp: nowIso, level: "INFO", message: `Pipeline context loaded: ${input.pipeline}` },
        { timestamp: nowIso, level: "INFO", message: "Waiting for available worker..." },
      ],
      events: [{ timestamp: nowIso, description: "Job queued", type: "queued" }],
      artifacts: [],
      errorMessage: null,
      reasoning: input.reasoning,
    };

    setJobs((prev) => [newJob, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}-created`,
        type: "job_triggered",
        message: `OpenClaw queued ${input.pipeline}`,
        timestamp: nowIso,
        jobId: id,
      },
      ...prev,
    ]);

    const startedAt = Date.now();
    const lifecycle = buildLifecycle(input.pipeline);

    const patchJob = (updater: (j: Job) => Job) => {
      setJobs((prev) => prev.map((j) => (j.id === id ? updater(j) : j)));
    };

    lifecycle.forEach((entry) => {
      setTimeout(() => {
        const t = new Date().toISOString();
        patchJob((j) => {
          const newLogs: LogEntry[] = entry.logLines.map((l) => ({
            timestamp: t,
            level: l.level,
            message: l.message,
          }));
          const newEvents: JobEvent[] = entry.event
            ? [...j.events, { ...entry.event, timestamp: t }]
            : j.events;
          return {
            ...j,
            status: entry.status ?? j.status,
            completedAt: entry.completedNow ? t : j.completedAt,
            duration: Math.round((Date.now() - startedAt) / 1000),
            logs: [...j.logs, ...newLogs],
            events: newEvents,
            artifacts: entry.artifactsNow ?? j.artifacts,
          };
        });
        if (entry.finalActivity) {
          setActivities((prev) => [
            {
              id: `act-${Date.now()}-completed`,
              type: "job_completed",
              message: `${id} completed: ${input.name}`,
              timestamp: t,
              jobId: id,
            },
            ...prev,
          ]);
        }
      }, entry.delayMs);
    });

    return newJob;
  }, []);

  const getJob = useCallback((id: string) => jobs.find((j) => j.id === id), [jobs]);

  const appendChatMessage = useCallback((message: ChatMessage) => {
    setChatMessages((prev) => [...prev, message]);
  }, []);

  const clearChat = useCallback(() => {
    setChatMessages([]);
    setLastFollowUp(null);
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const unreadAlertCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);
  const unreadCriticalCount = useMemo(
    () => alerts.filter((a) => !a.read && a.severity === "critical").length,
    [alerts],
  );

  const metrics = useMemo<DashboardMetrics>(() => {
    const byStatus: Record<string, number> = {
      completed: 0,
      running: 0,
      failed: 0,
      queued: 0,
      retrying: 0,
    };
    let totalDuration = 0;
    let completedCount = 0;
    for (const j of jobs) {
      byStatus[j.status] = (byStatus[j.status] ?? 0) + 1;
      if (j.status === "completed") {
        totalDuration += j.duration;
        completedCount++;
      }
    }
    const avgDuration = completedCount > 0 ? Math.round(totalDuration / completedCount) : 0;
    const totalTerminal = byStatus.completed + byStatus.failed;
    const successRate =
      totalTerminal > 0 ? Math.round((byStatus.completed / totalTerminal) * 100) : 100;

    return {
      totalJobs: jobs.length,
      totalJobsTrend: "+12% vs last week",
      successRate,
      activeSkills: 3,
      totalSkills: 6,
      avgDuration,
      statusDistribution: [
        { name: "Completed", value: byStatus.completed, color: "var(--color-success)" },
        { name: "Running", value: byStatus.running, color: "var(--color-accent)" },
        { name: "Failed", value: byStatus.failed, color: "var(--color-destructive)" },
        { name: "Queued", value: byStatus.queued, color: "var(--color-primary)" },
      ].filter((s) => s.value > 0),
      jobsByDay: [
        { date: "Apr 04", jobs: 24, failed: 2 },
        { date: "Apr 05", jobs: 31, failed: 1 },
        { date: "Apr 06", jobs: 28, failed: 3 },
        { date: "Apr 07", jobs: 35, failed: 1 },
        { date: "Apr 08", jobs: 29, failed: 2 },
        { date: "Apr 09", jobs: 33, failed: 4 },
        { date: "Apr 10", jobs: jobs.length, failed: byStatus.failed },
      ],
    };
  }, [jobs]);

  const value = useMemo(
    () => ({
      jobs,
      activities,
      chatMessages,
      lastFollowUp,
      alerts,
      unreadAlertCount,
      unreadCriticalCount,
      createJob,
      getJob,
      appendChatMessage,
      clearChat,
      setLastFollowUp,
      markAlertRead,
      markAllAlertsRead,
      metrics,
    }),
    [
      jobs,
      activities,
      chatMessages,
      lastFollowUp,
      alerts,
      unreadAlertCount,
      unreadCriticalCount,
      createJob,
      getJob,
      appendChatMessage,
      clearChat,
      markAlertRead,
      markAllAlertsRead,
      metrics,
    ],
  );

  return <JobStoreContext.Provider value={value}>{children}</JobStoreContext.Provider>;
}

export function useJobStore(): JobStoreValue {
  const ctx = useContext(JobStoreContext);
  if (!ctx) throw new Error("useJobStore must be used within JobStoreProvider");
  return ctx;
}
