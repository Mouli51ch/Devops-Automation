export type JobStatus = "completed" | "running" | "failed" | "queued" | "retrying";
export type TriggerSource = "openclaw" | "manual" | "cron";
export type SkillType = "shell" | "node";
export type SkillStatus = "active" | "idle" | "scheduled";
export type ServiceStatus = "healthy" | "degraded" | "down";
export type IncidentSeverity = "critical" | "warning" | "info";
export type ChatRole = "user" | "agent";

export interface LogEntry {
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR" | "FATAL";
  message: string;
}

export interface JobEvent {
  timestamp: string;
  description: string;
  type: "queued" | "running" | "stage_complete" | "completed" | "failed" | "retrying";
}

export interface JobArtifact {
  name: string;
  size: string;
  type: string;
}

export interface PipelineStage {
  name: string;
  status: "completed" | "running" | "failed" | "pending";
}

export interface ReasoningStep {
  label: string;
  description: string;
  timestamp: string;
  status: "completed" | "active" | "pending";
}

export interface Job {
  id: string;
  name: string;
  status: JobStatus;
  triggeredBy: TriggerSource;
  triggeredAt: string;
  completedAt?: string;
  duration: number;
  pipeline: string;
  environment: string;
  logs: LogEntry[];
  events: JobEvent[];
  artifacts: JobArtifact[];
  errorMessage: string | null;
  reasoning: ReasoningStep[];
}

export interface OpenClawSkill {
  id: string;
  name: string;
  type: SkillType;
  description: string;
  status: SkillStatus;
  lastInvoked: string;
  invokedBy: string;
  executionCount: number;
  cronSchedule?: string;
  recentLogs: string[];
}

export interface Pipeline {
  id: string;
  name: string;
  description: string;
  stages: PipelineStage[];
  lastRun: string;
  lastRunStatus: "completed" | "running" | "failed";
  environment: string;
  totalRuns: number;
  successRate: string;
}

export interface SystemService {
  id: string;
  name: string;
  status: ServiceStatus;
  latency: string;
  uptime: string;
  errorRate: string;
  icon: string;
  metadata?: Record<string, string>;
}

export interface Incident {
  id: string;
  service: string;
  description: string;
  severity: IncidentSeverity;
  occurredAt: string;
  resolvedAt?: string;
  resolution?: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  skillUsed?: string;
}

export interface Activity {
  id: string;
  type: "job_completed" | "job_failed" | "skill_invoked" | "system_alert" | "job_triggered";
  message: string;
  timestamp: string;
  jobId?: string;
}

export interface DashboardMetrics {
  totalJobs: number;
  totalJobsTrend: string;
  successRate: number;
  activeSkills: number;
  totalSkills: number;
  avgDuration: number;
  statusDistribution: { name: string; value: number; color: string }[];
  jobsByDay: { date: string; jobs: number; failed: number }[];
}

export interface JobFilters {
  search?: string;
  status?: JobStatus | "all";
  triggeredBy?: TriggerSource | "all";
  sort?: "date" | "duration" | "name";
}

export interface TriggerJobPayload {
  name: string;
  pipeline: string;
  environment: string;
  naturalLanguage?: string;
}

export interface SystemMetricPoint {
  time: string;
  cpu: number;
  memory: number;
  disk: number;
}

export type AlertSeverity = "critical" | "warning" | "info";

export interface AlertNotification {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  source: string;
  action?: { label: string; href: string };
  read: boolean;
}
