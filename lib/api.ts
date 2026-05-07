import {
  mockJobs,
  mockSkills,
  mockPipelines,
  mockServices,
  mockIncidents,
  mockChatMessages,
  mockActivities,
  mockDashboardMetrics,
  mockSystemMetrics,
} from "./mock-data";
import type {
  Job,
  JobFilters,
  TriggerJobPayload,
  OpenClawSkill,
  Pipeline,
  SystemService,
  Incident,
  ChatMessage,
  Activity,
  DashboardMetrics,
  SystemMetricPoint,
} from "./types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchJobs(filters?: JobFilters): Promise<Job[]> {
  await delay(600);
  let jobs = [...mockJobs];
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    jobs = jobs.filter(
      (j) => j.name.toLowerCase().includes(q) || j.id.toLowerCase().includes(q),
    );
  }
  if (filters?.status && filters.status !== "all") {
    jobs = jobs.filter((j) => j.status === filters.status);
  }
  if (filters?.triggeredBy && filters.triggeredBy !== "all") {
    jobs = jobs.filter((j) => j.triggeredBy === filters.triggeredBy);
  }
  if (filters?.sort === "name") jobs.sort((a, b) => a.name.localeCompare(b.name));
  else if (filters?.sort === "duration") jobs.sort((a, b) => b.duration - a.duration);
  else jobs.sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime());
  return jobs;
}

export async function fetchJobById(id: string): Promise<Job | null> {
  await delay(400);
  return mockJobs.find((j) => j.id === id) ?? null;
}

export async function triggerJob(payload: TriggerJobPayload): Promise<Job> {
  await delay(1200);
  const nowIso = new Date().toISOString();
  const newJob: Job = {
    id: `job-${String(mockJobs.length + 1).padStart(3, "0")}`,
    name: payload.name,
    status: "queued",
    triggeredBy: "manual",
    triggeredAt: nowIso,
    duration: 0,
    pipeline: payload.pipeline,
    environment: payload.environment,
    logs: [],
    events: [{ timestamp: nowIso, description: "Job queued", type: "queued" }],
    artifacts: [],
    errorMessage: null,
    reasoning: [
      { label: "Dashboard UI", description: "Job triggered via dashboard", timestamp: nowIso, status: "completed" },
      { label: "Backend /trigger", description: "POST request sent to MCP Hub", timestamp: nowIso, status: "completed" },
      { label: "MongoDB", description: "Job state written to database", timestamp: nowIso, status: "completed" },
      { label: "Queue", description: "Waiting for execution", timestamp: nowIso, status: "active" },
    ],
  };
  return newJob;
}

export async function fetchSkills(): Promise<OpenClawSkill[]> {
  await delay(500);
  return [...mockSkills];
}

export async function fetchPipelines(): Promise<Pipeline[]> {
  await delay(500);
  return [...mockPipelines];
}

export async function fetchServices(): Promise<SystemService[]> {
  await delay(400);
  return [...mockServices];
}

export async function fetchIncidents(): Promise<Incident[]> {
  await delay(400);
  return [...mockIncidents];
}

export async function fetchSystemMetrics(): Promise<SystemMetricPoint[]> {
  await delay(500);
  return [...mockSystemMetrics];
}

export async function fetchActivities(): Promise<Activity[]> {
  await delay(300);
  return [...mockActivities];
}

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  await delay(500);
  return { ...mockDashboardMetrics };
}

export async function fetchChatMessages(): Promise<ChatMessage[]> {
  await delay(200);
  return [...mockChatMessages];
}

const cannedResponses: { content: string; skillUsed: string }[] = [
  {
    content:
      "Ran `statusReport.js` — all 3 running jobs are healthy. No stuck pipelines detected. Last failure was job-005 about 2 hours ago (timeout on staging-validation).",
    skillUsed: "statusReport.js",
  },
  {
    content:
      "Executed `triggerJob.sh --pipeline=test-suite --env=staging`. Job ID: job-019, status: queued. I'll ping you when it completes.",
    skillUsed: "triggerJob.sh",
  },
  {
    content:
      "Ran `readLogs.js` on the latest failed job. The error is a connection timeout to MongoDB — looks like the container restarted during the migration. The retry should succeed.",
    skillUsed: "readLogs.js",
  },
  {
    content:
      "Ran `analyzeError.js` on job-005. Root cause: the staging-validation pipeline timed out because the health check endpoint was returning 503. The downstream API dependency was temporarily unavailable.",
    skillUsed: "analyzeError.js",
  },
  {
    content:
      "Checked via `heartbeat.js` — all services are up. Backend API: 23ms, MongoDB: 8ms, OpenClaw Agent: connected. No anomalies.",
    skillUsed: "heartbeat.js",
  },
];

let cannedIndex = 0;

export async function sendChatMessage(_text: string): Promise<ChatMessage> {
  await delay(1500);
  const response = cannedResponses[cannedIndex % cannedResponses.length];
  cannedIndex++;
  return {
    id: `msg-${Date.now()}`,
    role: "agent",
    content: response.content,
    timestamp: new Date().toISOString(),
    skillUsed: response.skillUsed,
  };
}
