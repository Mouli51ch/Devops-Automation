# UI Rebuild Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the frontend into a polished, professional mock dashboard with proper Next.js routing, centralized mock data, working interactions, and two new pages (Chat, Skills).

**Architecture:** Next.js App Router with file-based routing under a `(dashboard)` route group sharing a sidebar+topbar layout. Centralized mock data in `lib/mock-data.ts` consumed through a fake API layer in `lib/api.ts` with simulated delays. Client components only where interactivity is required.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, shadcn/ui (Radix), Tailwind CSS 4, Recharts, react-hook-form + zod, Lucide icons.

---

## Task 1: Types and Mock Data Layer

**Files:**
- Create: `lib/types.ts`
- Create: `lib/mock-data.ts`
- Create: `lib/api.ts`

**Step 1: Create TypeScript types**

Create `lib/types.ts` with all domain types:

```ts
// Job statuses and trigger sources
export type JobStatus = "completed" | "running" | "failed" | "queued" | "retrying";
export type TriggerSource = "openclaw" | "manual" | "cron";
export type SkillType = "shell" | "node";
export type SkillStatus = "active" | "idle" | "scheduled";
export type ServiceStatus = "healthy" | "degraded" | "down";
export type IncidentSeverity = "critical" | "warning" | "info";
export type ChatRole = "user" | "agent";

// Log entry for jobs
export interface LogEntry {
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR" | "FATAL";
  message: string;
}

// Event in a job lifecycle
export interface JobEvent {
  timestamp: string;
  description: string;
  type: "queued" | "running" | "stage_complete" | "completed" | "failed" | "retrying";
}

// Artifact produced by a job
export interface JobArtifact {
  name: string;
  size: string;
  type: string;
}

// Pipeline stage
export interface PipelineStage {
  name: string;
  status: "completed" | "running" | "failed" | "pending";
}

// Main Job type
export interface Job {
  id: string;
  name: string;
  status: JobStatus;
  triggeredBy: TriggerSource;
  triggeredAt: string;
  completedAt?: string;
  duration: number; // seconds
  pipeline: string;
  environment: string;
  logs: LogEntry[];
  events: JobEvent[];
  artifacts: JobArtifact[];
  errorMessage: string | null;
  // Reasoning trace
  reasoning: ReasoningStep[];
}

export interface ReasoningStep {
  label: string;
  description: string;
  timestamp: string;
  status: "completed" | "active" | "pending";
}

// OpenClaw Skill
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

// Pipeline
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

// System service
export interface SystemService {
  id: string;
  name: string;
  status: ServiceStatus;
  latency: string;
  uptime: string;
  errorRate: string;
  icon: string; // lucide icon name
  metadata?: Record<string, string>;
}

// Incident
export interface Incident {
  id: string;
  service: string;
  description: string;
  severity: IncidentSeverity;
  occurredAt: string;
  resolvedAt?: string;
  resolution?: string;
}

// Chat
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  skillUsed?: string;
}

// Activity feed
export interface Activity {
  id: string;
  type: "job_completed" | "job_failed" | "skill_invoked" | "system_alert" | "job_triggered";
  message: string;
  timestamp: string;
  jobId?: string;
}

// Dashboard metrics
export interface DashboardMetrics {
  totalJobs: number;
  totalJobsTrend: string;
  successRate: number;
  activeSkills: number;
  totalSkills: number;
  avgDuration: number; // seconds
  statusDistribution: { name: string; value: number; color: string }[];
  jobsByDay: { date: string; jobs: number; failed: number }[];
}

// Filters
export interface JobFilters {
  search?: string;
  status?: JobStatus | "all";
  triggeredBy?: TriggerSource | "all";
  sort?: "date" | "duration" | "name";
}

// Trigger job form
export interface TriggerJobPayload {
  name: string;
  pipeline: string;
  environment: string;
  naturalLanguage?: string;
}

// System metrics (for charts)
export interface SystemMetricPoint {
  time: string;
  cpu: number;
  memory: number;
  disk: number;
}
```

**Step 2: Create mock data**

Create `lib/mock-data.ts` with 18 jobs, 6 skills, 5 pipelines, 4 services, 4 incidents, chat messages, activities, dashboard metrics, and system metric points. Every job has realistic logs, events, artifacts, and reasoning traces. Jobs should have a mix of statuses and trigger sources. Timestamps should be relative to "today" for realism — use ISO strings from the last 24-48h.

Key data to include:
- 18 jobs: ~10 completed, 3 running, 2 failed, 2 queued, 1 retrying. Mix of openclaw/manual/cron triggers. Pipelines match the 5 mock pipelines.
- 6 skills exactly as in design: triggerJob.sh (shell, active), statusReport.js (node, active/cron), readLogs.js (node, idle), analyzeError.js (node, idle), retryFailed.js (node, active/cron), heartbeat.js (node, scheduled).
- 5 pipelines: staging-validation, production-deploy, test-suite, security-scan, db-migration. Each with 3-4 stages.
- 4 services: MCP Hub Backend (Express), MongoDB, OpenClaw Agent, React Frontend. No Redis. OpenClaw Agent has extra metadata (connected platform, skills loaded, last heartbeat).
- 4 incidents with mix of severities, 3 resolved, 1 active.
- 6 pre-populated chat messages showing the Telegram -> OpenClaw -> skill flow per design.
- 10 activity items.
- Dashboard metrics with 7 days of job counts and status distribution.
- 24 system metric data points (hourly over last 24h).

**Step 3: Create mock API service**

Create `lib/api.ts`:

```ts
import { mockJobs, mockSkills, mockPipelines, mockServices, mockIncidents, mockChatMessages, mockActivities, mockDashboardMetrics, mockSystemMetrics } from "./mock-data";
import type { Job, JobFilters, TriggerJobPayload, OpenClawSkill, Pipeline, SystemService, Incident, ChatMessage, Activity, DashboardMetrics, SystemMetricPoint } from "./types";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function fetchJobs(filters?: JobFilters): Promise<Job[]> {
  await delay(600);
  let jobs = [...mockJobs];
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    jobs = jobs.filter(j => j.name.toLowerCase().includes(q) || j.id.toLowerCase().includes(q));
  }
  if (filters?.status && filters.status !== "all") {
    jobs = jobs.filter(j => j.status === filters.status);
  }
  if (filters?.triggeredBy && filters.triggeredBy !== "all") {
    jobs = jobs.filter(j => j.triggeredBy === filters.triggeredBy);
  }
  if (filters?.sort === "name") jobs.sort((a, b) => a.name.localeCompare(b.name));
  else if (filters?.sort === "duration") jobs.sort((a, b) => b.duration - a.duration);
  else jobs.sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime());
  return jobs;
}

export async function fetchJobById(id: string): Promise<Job | null> {
  await delay(400);
  return mockJobs.find(j => j.id === id) ?? null;
}

export async function triggerJob(payload: TriggerJobPayload): Promise<Job> {
  await delay(1200);
  // Return a new job with status "queued"
  const newJob: Job = {
    id: `job-${String(mockJobs.length + 1).padStart(3, "0")}`,
    name: payload.name,
    status: "queued",
    triggeredBy: "manual",
    triggeredAt: new Date().toISOString(),
    duration: 0,
    pipeline: payload.pipeline,
    environment: payload.environment,
    logs: [],
    events: [{ timestamp: new Date().toISOString(), description: "Job queued", type: "queued" }],
    artifacts: [],
    errorMessage: null,
    reasoning: [
      { label: "Dashboard UI", description: "Job triggered via dashboard", timestamp: new Date().toISOString(), status: "completed" },
      { label: "Backend /trigger", description: "POST request sent to MCP Hub", timestamp: new Date().toISOString(), status: "completed" },
      { label: "MongoDB", description: "Job state written to database", timestamp: new Date().toISOString(), status: "completed" },
      { label: "Queue", description: "Waiting for execution", timestamp: new Date().toISOString(), status: "active" },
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

// Canned chat responses that reference skills
const cannedResponses: { content: string; skillUsed: string }[] = [
  { content: "Ran `statusReport.js` — all 3 running jobs are healthy. No stuck pipelines detected. Last failure was job-005 about 2 hours ago (timeout on staging-validation).", skillUsed: "statusReport.js" },
  { content: "Executed `triggerJob.sh --pipeline=test-suite --env=staging`. Job ID: job-019, status: queued. I'll ping you when it completes.", skillUsed: "triggerJob.sh" },
  { content: "Ran `readLogs.js` on the latest failed job. The error is a connection timeout to MongoDB — looks like the container restarted during the migration. The retry should succeed.", skillUsed: "readLogs.js" },
  { content: "Ran `analyzeError.js` on job-005. Root cause: the staging-validation pipeline timed out because the health check endpoint was returning 503. The downstream API dependency was temporarily unavailable.", skillUsed: "analyzeError.js" },
  { content: "Checked via `heartbeat.js` — all services are up. Backend API: 23ms, MongoDB: 8ms, OpenClaw Agent: connected. No anomalies.", skillUsed: "heartbeat.js" },
];

let cannedIndex = 0;

export async function sendChatMessage(text: string): Promise<ChatMessage> {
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
```

**Step 4: Verify types compile**

Run: `npx tsc --noEmit lib/types.ts` (or just `npm run build` later)
Expected: No type errors in these files.

**Step 5: Commit**

```bash
git add lib/types.ts lib/mock-data.ts lib/api.ts
git commit -m "feat: add centralized types, mock data, and API service layer"
```

---

## Task 2: Shared Components (StatusBadge, ErrorCard, EmptyState, useAsyncData)

**Files:**
- Create: `components/shared/status-badge.tsx`
- Create: `components/shared/error-card.tsx`
- Create: `components/shared/empty-state.tsx`
- Create: `hooks/use-async-data.ts`

**Step 1: Create StatusBadge**

```tsx
// components/shared/status-badge.tsx
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  completed: "bg-success/10 text-success",
  healthy: "bg-success/10 text-success",
  running: "bg-accent/10 text-accent animate-pulse",
  active: "bg-success/10 text-success",
  failed: "bg-destructive/10 text-destructive",
  down: "bg-destructive/10 text-destructive",
  queued: "bg-primary/10 text-primary",
  retrying: "bg-warning/10 text-warning",
  warning: "bg-warning/10 text-warning",
  degraded: "bg-warning/10 text-warning",
  idle: "bg-muted text-muted-foreground",
  scheduled: "bg-primary/10 text-primary",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize",
      statusStyles[status] ?? "bg-muted text-muted-foreground",
      className
    )}>
      {status}
    </span>
  );
}
```

**Step 2: Create ErrorCard**

```tsx
// components/shared/error-card.tsx
"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorCard({ message = "Something went wrong", onRetry }: ErrorCardProps) {
  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6 flex flex-col items-center gap-3 text-center">
      <AlertCircle size={24} className="text-destructive" />
      <p className="text-sm font-medium text-destructive">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors"
        >
          <RefreshCw size={14} />
          Try again
        </button>
      )}
    </div>
  );
}
```

**Step 3: Create EmptyState**

```tsx
// components/shared/empty-state.tsx
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon size={40} className="text-muted-foreground/50 mb-4" />
      <h3 className="text-sm font-semibold mb-1">{title}</h3>
      {description && <p className="text-xs text-muted-foreground max-w-xs">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
```

**Step 4: Create useAsyncData hook**

```tsx
// hooks/use-async-data.ts
"use client";

import { useState, useEffect, useCallback } from "react";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAsyncData<T>(fetchFn: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "An error occurred");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}
```

**Step 5: Commit**

```bash
git add components/shared/ hooks/use-async-data.ts
git commit -m "feat: add shared StatusBadge, ErrorCard, EmptyState, and useAsyncData hook"
```

---

## Task 3: Root Layout and Next.js Config Fix

**Files:**
- Modify: `app/layout.tsx`
- Modify: `next.config.mjs`
- Modify: `app/globals.css` (add new animations)

**Step 1: Fix next.config.mjs**

Set `ignoreBuildErrors` to false:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
}

export default nextConfig
```

**Step 2: Update root layout**

Update `app/layout.tsx` — keep Geist fonts, update metadata title to "OpenClaw Dashboard", keep Analytics, add Toaster from sonner. Remove unused `_geist` and `_geistMono` prefixed variables — use them properly or use CSS variable approach. Keep `className="dark"` on html.

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "OpenClaw Dashboard",
  description: "AI-Powered DevOps Orchestration via Natural Language",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
        <Toaster theme="dark" />
        <Analytics />
      </body>
    </html>
  );
}
```

**Step 3: Add new CSS animations to globals.css**

Append to existing animations in `app/globals.css`:

```css
/* Status pulse for running badges */
@keyframes status-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Shimmer for chat thinking state */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.shimmer {
  background: linear-gradient(90deg, transparent 25%, oklch(0.25 0 0) 50%, transparent 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

/* Page fade in */
@keyframes page-fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-fade-in {
  animation: page-fade-in 0.3s ease-out forwards;
}
```

**Step 4: Verify build**

Run: `npm run build`
Expected: Should build (may have errors from old components referencing removed PageType — these get fixed in Task 4).

**Step 5: Commit**

```bash
git add app/layout.tsx next.config.mjs app/globals.css
git commit -m "feat: fix TS config, update root layout, add CSS animations"
```

---

## Task 4: Dashboard Layout Shell and Sidebar

**Files:**
- Create: `app/(dashboard)/layout.tsx`
- Create: `components/layout/sidebar.tsx`
- Create: `components/layout/top-navbar.tsx`

**Step 1: Create the sidebar**

Build `components/layout/sidebar.tsx` as a client component. Uses `usePathname()` from `next/navigation` to determine active route. Uses `Link` from `next/link` for navigation.

6 nav items: Dashboard (`/`), Jobs (`/jobs`), Skills (`/skills`), Chat (`/chat`), Pipelines (`/pipelines`), System Health (`/system`).

Icons: LayoutDashboard, Zap, Wrench, MessageSquare, GitBranch, Activity.

Bottom section: Demo User avatar with "Demo User" name + "demo@openclaw.dev" email text.

Sidebar width: `w-64` on desktop. Collapse to `w-16` (icon-only) on tablet using a responsive approach. The sidebar should accept a `collapsed` state prop controlled by the layout.

Logo section: "OpenClaw" with a bot icon, subtitle "AI Orchestration".

**Step 2: Create the top navbar**

Build `components/layout/top-navbar.tsx` as a client component. Shows:
- Page title derived from `usePathname()` (map routes to titles)
- Environment badge "Staging" (cosmetic)
- Chat toggle button (MessageSquare icon) that calls `onToggleChat` prop
- Bell icon (cosmetic notification button)
- User avatar "DU" with "Demo User" text

Remove the broken Moon/theme toggle icon.

**Step 3: Create the dashboard layout**

Build `app/(dashboard)/layout.tsx` as a client component:

```tsx
"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNavbar } from "@/components/layout/top-navbar";
import { ChatDrawer } from "@/components/chat/chat-drawer";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar onToggleChat={() => setChatOpen(true)} />
        <main className="flex-1 overflow-auto">
          <div className="page-fade-in">
            {children}
          </div>
        </main>
      </div>
      <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  );
}
```

Note: The ChatDrawer component will be created in Task 9. For now, create a placeholder that renders nothing, so the layout compiles.

Create a temporary `components/chat/chat-drawer.tsx`:

```tsx
"use client";

export function ChatDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return null; // Placeholder — implemented in Task 9
}
```

**Step 4: Verify the layout renders**

Create a minimal `app/(dashboard)/page.tsx`:

```tsx
export default function DashboardPage() {
  return <div className="p-8"><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-muted-foreground text-sm">Loading...</p></div>;
}
```

Run: `npm run dev` and navigate to `http://localhost:3000/` — should show sidebar + topbar + "Dashboard" text.

**Step 5: Commit**

```bash
git add app/(dashboard)/ components/layout/ components/chat/chat-drawer.tsx
git commit -m "feat: add dashboard layout shell with sidebar and topbar"
```

---

## Task 5: Landing Page Rebuild

**Files:**
- Modify: `app/page.tsx` (complete rewrite)
- Delete: `components/landing-page.tsx` (content moves to app/page.tsx)

**Step 1: Rewrite app/page.tsx as the landing page**

This is now a server component (remove `"use client"`). Replace `useState` routing with a static landing page.

Key changes from old landing page:
- All `setCurrentPage("dashboard")` calls become `<Link href="/">Go to Dashboard</Link>` (using next/link)
- Hero copy: "AI-Powered DevOps" → "AI-Powered DevOps via Natural Language". Subtitle: "Tell OpenClaw what to do in plain English via Telegram or Discord. It handles the rest — triggering jobs, reading logs, diagnosing errors."
- Features grid updated to 6 OpenClaw-specific features:
  1. NL Job Triggering — "Say 'run the validator for staging' and OpenClaw triggers it via triggerJob.sh"
  2. Skill-Based Automation — "Modular skills (shell scripts, Node.js) execute specific tasks"
  3. Live Chat Interface — "Real-time chat with OpenClaw, see which skills it invokes"
  4. Pipeline Monitoring — "Track pipeline stages, success rates, and run history"
  5. Error Diagnosis — "OpenClaw reads logs and explains failures in plain language"
  6. Scheduled Reports — "Daily summaries and heartbeat checks via Telegram"
- "How It Works" becomes 4 steps: You (Telegram/Discord) → OpenClaw Agent → Skills → MCP Hub Backend
- Architecture diagram: User (Telegram/Discord) at top → OpenClaw Agent → Skills row (triggerJob.sh, readLogs.js, statusReport.js) → MCP Hub Backend (Express + MongoDB) → React Dashboard
- Keep all existing animations (floating orbs, gradient text, fade-in)
- Keep the visual quality and glass-morphism effects

**Step 2: Delete old component**

Delete `components/landing-page.tsx` (its content is now in `app/page.tsx`).

**Step 3: Delete old SPA routing references**

The old `app/page.tsx` exports `PageType` which is imported by `components/sidebar.tsx` and other components. Since we're replacing routing entirely, these old imports will break — that's fine, those old components are being replaced in Task 4 (sidebar) and later tasks.

**Step 4: Verify**

Run: `npm run dev`, navigate to `http://localhost:3000` — should show the new landing page.

**Step 5: Commit**

```bash
git add app/page.tsx
git rm components/landing-page.tsx
git commit -m "feat: rebuild landing page with OpenClaw architecture"
```

---

## Task 6: Dashboard Overview Page

**Files:**
- Rewrite: `app/(dashboard)/page.tsx`
- Create: `components/dashboard/metric-card.tsx`
- Create: `components/dashboard/job-status-chart.tsx`
- Create: `components/dashboard/jobs-over-time-chart.tsx`
- Create: `components/dashboard/activity-feed.tsx`
- Create: `components/dashboard/system-health-summary.tsx`
- Create: `components/dashboard/quick-actions.tsx`

**Step 1: Create dashboard metric card**

Client component. Takes title, value, trend (string like "+12%"), and an icon. Shows the icon in a colored circle, the value large, the trend as small muted text. Reuse the card styling from the old `metric-card.tsx` but improve it.

**Step 2: Create job status chart**

Client component using Recharts `PieChart` (donut). Takes `statusDistribution` from DashboardMetrics. Colors: completed=success, running=accent, failed=destructive, queued=primary.

**Step 3: Create jobs over time chart**

Client component using Recharts `AreaChart`. Takes `jobsByDay` from DashboardMetrics. Shows total jobs as area and failed jobs as a second smaller area. X-axis: dates. Y-axis: count.

**Step 4: Create activity feed**

Client component. Takes activities array. Each item shows an icon (based on type), message, relative timestamp, and optional link to job. Use appropriate icons: CheckCircle for completed, XCircle for failed, Zap for skill_invoked, AlertCircle for system_alert, Play for job_triggered.

**Step 5: Create system health summary**

Takes services array (from mock). Shows 4 service status dots with names in a compact card. Links to /system page.

**Step 6: Create quick actions**

Row of 3 action buttons:
- "Trigger Job" — opens trigger job dialog (handled later, for now just a button)
- "View All Jobs" — Link to /jobs
- "Open Chat" — calls onOpenChat prop

**Step 7: Wire up the dashboard page**

`app/(dashboard)/page.tsx` as a client component using `useAsyncData` to load dashboard metrics, activities, and services. Shows loading skeletons while loading, then renders the grid:

```
[MetricCard] [MetricCard] [MetricCard] [MetricCard]
[PieChart               ] [AreaChart               ]
[ActivityFeed           ] [SystemHealth + QuickActions]
```

**Step 8: Commit**

```bash
git add app/(dashboard)/page.tsx components/dashboard/
git commit -m "feat: build dashboard overview with charts, metrics, and activity feed"
```

---

## Task 7: Jobs List Page with Working Filters

**Files:**
- Create: `app/(dashboard)/jobs/page.tsx`
- Create: `components/jobs/jobs-table.tsx`
- Create: `components/jobs/job-filters.tsx`
- Create: `components/jobs/trigger-job-dialog.tsx`

**Step 1: Create job filters component**

Client component with:
- Search input (controlled, debounced with 300ms)
- Status select dropdown: All, Completed, Running, Failed, Queued, Retrying
- Triggered By select dropdown: All, OpenClaw, Manual, Cron
- Sort select: Date (default), Duration, Name
- All filter changes call an `onFilterChange(filters: JobFilters)` prop

Use shadcn `Select` for dropdowns, shadcn `Input` for search.

**Step 2: Create jobs table**

Client component taking `jobs: Job[]`. Renders a table with columns: Status (StatusBadge), Job ID (mono), Name, Triggered By (badge), Pipeline, Duration (formatted), Time (relative). Each row is a `Link` to `/jobs/${job.id}`. On mobile, render as cards instead of table rows (use a breakpoint check).

**Step 3: Create trigger job dialog**

Client component using shadcn `Dialog`, react-hook-form, and zod.

Schema:
```ts
const triggerJobSchema = z.object({
  name: z.string().min(1, "Job name is required"),
  pipeline: z.string().min(1, "Select a pipeline"),
  environment: z.enum(["staging", "production", "development"]),
  naturalLanguage: z.string().optional(),
});
```

Form fields: Job name (Input), Pipeline (Select with options from mock pipelines), Environment (Select), "Or describe in natural language" (Textarea, optional).

On submit: call `triggerJob()` from api.ts, show loading state on button, on success show sonner toast "Job queued successfully", call `onJobTriggered(newJob)` prop to add to list.

**Step 4: Wire up the jobs page**

`app/(dashboard)/jobs/page.tsx` as a client component:
- Uses `useAsyncData(fetchJobs)` for initial load
- Filter state managed with `useState<JobFilters>`
- Re-fetches when filters change (pass filters to fetchJobs)
- Shows skeleton table while loading, ErrorCard on error, EmptyState if no jobs match filters
- "Trigger Job" button in header opens the dialog
- New triggered jobs prepended to the list (local state update, no refetch needed)

**Step 5: Commit**

```bash
git add app/(dashboard)/jobs/ components/jobs/
git commit -m "feat: build jobs page with working search, filters, and trigger dialog"
```

---

## Task 8: Job Detail Page with 5 Tabs

**Files:**
- Create: `app/(dashboard)/jobs/[id]/page.tsx`
- Create: `components/jobs/job-detail-header.tsx`
- Create: `components/jobs/tabs/job-overview-tab.tsx`
- Create: `components/jobs/tabs/job-logs-tab.tsx`
- Create: `components/jobs/tabs/job-reasoning-tab.tsx`
- Create: `components/jobs/tabs/job-artifacts-tab.tsx`
- Create: `components/jobs/tabs/job-events-tab.tsx`

**Step 1: Create job detail header**

Takes a `Job` prop. Shows: back link (Link to /jobs), job name as h1, status badge, metadata grid (pipeline, environment, triggered by as badge, duration formatted, started at, completed at, error message if any). If running, show a Progress bar.

**Step 2: Create overview tab**

Takes a `Job` prop. Shows execution summary text and pipeline stages as vertical list with status icons (CheckCircle for completed, Circle for pending, AlertCircle for failed, animated Circle for running).

**Step 3: Create logs tab**

Takes `logs: LogEntry[]`. Client component with:
- Level filter dropdown (All, INFO, WARN, ERROR)
- Search input to filter log messages
- Monospace scrollable area showing timestamp + level + message
- Color coding: INFO=muted-foreground, WARN=warning, ERROR/FATAL=destructive
- Both filters actually work (filter the log array)

**Step 4: Create reasoning tab**

Takes `reasoning: ReasoningStep[]` and `triggeredBy: TriggerSource`.

If triggered by OpenClaw: show vertical timeline with steps:
1. "You (Telegram)" — "Sent command to OpenClaw Agent"
2. "OpenClaw Agent" — "Parsed intent, selected skill"
3. "Skill: triggerJob.sh" — "Executed POST /trigger on backend"
4. "MCP Hub Backend" — "Job state written to MongoDB"
5. "Queue" — "Waiting for execution" (or "Completed" etc.)

Each step shows an arrow down, a colored dot (completed=green, active=amber pulse, pending=gray), label, description, and timestamp.

If triggered manually: show shorter trace: Dashboard UI → Backend /trigger → MongoDB.

**Step 5: Create artifacts tab**

Takes `artifacts: JobArtifact[]`. Shows list of files with icon, name, size, type badge, and download button (non-functional). If empty, show EmptyState.

**Step 6: Create events tab**

Takes `events: JobEvent[]`. Vertical timeline with timestamp, description, and type-based icon. Connected by a vertical line.

**Step 7: Wire up the page**

`app/(dashboard)/jobs/[id]/page.tsx` as a client component:
- Uses `useParams()` to get `id`
- Uses `useAsyncData(() => fetchJobById(id))` to load job
- Shows skeleton while loading, ErrorCard if not found, otherwise renders header + shadcn `Tabs` with 5 tabs

**Step 8: Commit**

```bash
git add app/(dashboard)/jobs/[id]/ components/jobs/
git commit -m "feat: build job detail page with 5 working tabs"
```

---

## Task 9: OpenClaw Chat (Full Page + Drawer)

**Files:**
- Create: `app/(dashboard)/chat/page.tsx`
- Create: `components/chat/openclaw-chat.tsx`
- Create: `components/chat/chat-bubble.tsx`
- Create: `components/chat/chat-input.tsx`
- Rewrite: `components/chat/chat-drawer.tsx` (replace placeholder)

**Step 1: Create chat bubble**

Takes a `ChatMessage`. Agent messages show a bot icon (Bot from lucide) with "OpenClaw" label, the message content, and if `skillUsed` is set, a small code badge showing the skill name. User messages are right-aligned with a different bg color.

Timestamps shown in small muted text below each bubble.

**Step 2: Create chat input**

Client component with a text input and send button. Takes `onSend(text: string)` and `disabled: boolean` props. Shows the input with a Send icon button. Handles Enter key to submit.

**Step 3: Create OpenClaw chat component**

This is the shared chat UI used by both the full page and the drawer. Takes no props — manages its own state.

State:
- `messages: ChatMessage[]` — initialized from `mockChatMessages`
- `isThinking: boolean`

Renders:
- Header: "OpenClaw Agent" + green "online" dot + "via Telegram" label
- Scrollable message area with ChatBubbles
- When `isThinking` is true, show a shimmer bubble ("OpenClaw is thinking...")
- ChatInput at bottom

On send: append user message to state, set isThinking=true, call `sendChatMessage(text)`, on response append agent message, set isThinking=false. Auto-scroll to bottom on new messages.

**Step 4: Create the full chat page**

`app/(dashboard)/chat/page.tsx`:

```tsx
"use client";

import { OpenClawChat } from "@/components/chat/openclaw-chat";

export default function ChatPage() {
  return (
    <div className="h-full flex flex-col">
      <OpenClawChat fullPage />
    </div>
  );
}
```

The `fullPage` prop makes it take full height. Without it, it has a max height (for the drawer).

**Step 5: Implement the chat drawer**

Replace the placeholder `components/chat/chat-drawer.tsx`:

```tsx
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { OpenClawChat } from "@/components/chat/openclaw-chat";

interface ChatDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatDrawer({ open, onOpenChange }: ChatDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 pt-4 pb-0">
          <SheetTitle>OpenClaw Chat</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-hidden">
          <OpenClawChat />
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

**Step 6: Verify both chat UIs work**

Run: `npm run dev`
- Navigate to `/chat` — should show full page chat with pre-populated messages
- Click chat icon in topbar — drawer should slide in from right with same chat UI
- Type a message and send — should see thinking shimmer, then canned response

**Step 7: Commit**

```bash
git add app/(dashboard)/chat/ components/chat/
git commit -m "feat: build OpenClaw chat page and slide-out drawer"
```

---

## Task 10: Skills Page

**Files:**
- Create: `app/(dashboard)/skills/page.tsx`
- Create: `components/skills/skill-card.tsx`
- Create: `components/skills/skill-status-badge.tsx`
- Create: `components/skills/skill-log-modal.tsx`

**Step 1: Create skill status badge**

Simple component — same pattern as StatusBadge but with skill-specific labels. Active shows with a green dot, idle with gray, scheduled with blue clock icon.

**Step 2: Create skill log modal**

Dialog showing mock execution logs for a skill. Takes `skill: OpenClawSkill` and `open/onOpenChange` props. Shows skill name in header, then a monospace scrollable area with the skill's `recentLogs` array.

**Step 3: Create skill card**

Card component showing:
- Skill filename as title (e.g., "triggerJob.sh")
- Type badge: "shell" or "node" (small colored badge)
- Description text
- Status badge (active/idle/scheduled)
- Stats row: Last invoked (relative time), Invocation count
- "View Logs" button that opens the SkillLogModal

**Step 4: Wire up the skills page**

`app/(dashboard)/skills/page.tsx` as a client component:
- Uses `useAsyncData(fetchSkills)` to load skills
- Summary bar at top: "6 skills registered — 3 active — 0 errors"
- 2-column grid of SkillCards
- Loading: 6 skeleton cards. Error: ErrorCard. Empty: EmptyState.

**Step 5: Commit**

```bash
git add app/(dashboard)/skills/ components/skills/
git commit -m "feat: build OpenClaw skills registry page"
```

---

## Task 11: Pipelines Page

**Files:**
- Create: `app/(dashboard)/pipelines/page.tsx`
- Create: `components/pipelines/pipeline-card.tsx`
- Create: `components/pipelines/pipeline-stages.tsx`

**Step 1: Create pipeline stages visualization**

Takes `stages: PipelineStage[]`. Renders as a horizontal flow: stage boxes connected by arrows. Each stage has a status indicator (green check, amber spinner, red X, gray circle).

**Step 2: Create pipeline card**

Card component showing:
- Pipeline name + description
- Status badge for last run
- Compact stage flow (PipelineStages)
- Stats: Total runs, Success rate, Last run time
- Run button (cosmetic)
- Click to expand/collapse showing full stage details

Use shadcn `Collapsible` for expand/collapse.

**Step 3: Wire up the pipelines page**

`app/(dashboard)/pipelines/page.tsx` as a client component:
- Uses `useAsyncData(fetchPipelines)` to load pipelines
- 2-column grid of PipelineCards
- Loading: skeleton cards. Error: ErrorCard.

**Step 4: Commit**

```bash
git add app/(dashboard)/pipelines/ components/pipelines/
git commit -m "feat: build pipelines page with stage visualization"
```

---

## Task 12: System Health Page

**Files:**
- Create: `app/(dashboard)/system/page.tsx`
- Create: `components/system/service-status-card.tsx`
- Create: `components/system/incident-timeline.tsx`
- Create: `components/system/system-metrics-charts.tsx`

**Step 1: Create service status card**

Card for each service. Shows: icon, name, status badge, uptime %, latency, error rate. For the OpenClaw Agent card, additionally show: connected platform (Telegram), skills loaded (6), last heartbeat.

**Step 2: Create incident timeline**

Vertical timeline of incidents. Each shows: severity badge, description, when it occurred, resolution status, resolution text if resolved.

**Step 3: Create system metrics charts**

Client component using Recharts `LineChart`. Shows 3 lines (CPU, Memory, Disk) over the last 24 hours.

**Step 4: Wire up the system health page**

`app/(dashboard)/system/page.tsx` as a client component:
- Uses `useAsyncData` to load services, incidents, and system metrics (3 parallel calls)
- Overall status banner at top
- 4 service cards in 2x2 grid
- Incident timeline
- System metrics chart
- Loading: skeletons. Error: ErrorCard.

**Step 5: Commit**

```bash
git add app/(dashboard)/system/ components/system/
git commit -m "feat: build system health page with services, incidents, and metrics"
```

---

## Task 13: Cleanup Old Components

**Files:**
- Delete: `components/sidebar.tsx`
- Delete: `components/top-navbar.tsx`
- Delete: `components/dashboard.tsx`
- Delete: `components/jobs-list.tsx`
- Delete: `components/jobs-table.tsx`
- Delete: `components/job-detail.tsx`
- Delete: `components/job-detail-header.tsx`
- Delete: `components/job-detail-tabs.tsx`
- Delete: `components/metric-card.tsx`
- Delete: `components/job-status-chart.tsx`
- Delete: `components/recent-activity.tsx`
- Delete: `components/system-health.tsx`
- Delete: `components/pipelines-page.tsx`
- Delete: `components/agents-page.tsx`
- Delete: `components/health-page.tsx`
- Delete: `components/theme-provider.tsx`
- Delete: `components/tabs/job-overview-tab.tsx`
- Delete: `components/tabs/job-logs-tab.tsx`
- Delete: `components/tabs/job-reasoning-tab.tsx`
- Delete: `components/tabs/job-artifacts-tab.tsx`
- Delete: `components/tabs/job-events-tab.tsx`
- Move: `components/ui/use-mobile.tsx` → `hooks/use-mobile.ts` (it's a hook, not a UI component)

**Step 1: Delete all old components**

Remove all files listed above. These have been replaced by new components in domain-specific folders.

**Step 2: Move use-mobile hook**

The file `components/ui/use-mobile.tsx` is a React hook, not a UI component. Move it to `hooks/use-mobile.ts`. Update any imports if needed (check if anything imports from the old path).

**Step 3: Verify build**

Run: `npm run build`
Expected: Builds successfully with no type errors (since `ignoreBuildErrors` is now false).

If there are type errors, fix them.

**Step 4: Commit**

```bash
git rm components/sidebar.tsx components/top-navbar.tsx components/dashboard.tsx components/jobs-list.tsx components/jobs-table.tsx components/job-detail.tsx components/job-detail-header.tsx components/job-detail-tabs.tsx components/metric-card.tsx components/job-status-chart.tsx components/recent-activity.tsx components/system-health.tsx components/pipelines-page.tsx components/agents-page.tsx components/health-page.tsx components/theme-provider.tsx components/tabs/
git add hooks/use-mobile.ts
git commit -m "chore: remove old components, reorganize hooks"
```

---

## Task 14: Error Boundaries and Final Polish

**Files:**
- Create: `app/(dashboard)/error.tsx`
- Create: `app/(dashboard)/jobs/error.tsx`
- Create: `app/(dashboard)/jobs/[id]/error.tsx`
- Create: `app/(dashboard)/chat/error.tsx`
- Create: `app/(dashboard)/skills/error.tsx`
- Create: `app/(dashboard)/pipelines/error.tsx`
- Create: `app/(dashboard)/system/error.tsx`
- Create: `app/(dashboard)/loading.tsx`

**Step 1: Create error boundary template**

All error.tsx files follow the same pattern:

```tsx
"use client";

import { ErrorCard } from "@/components/shared/error-card";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-8">
      <ErrorCard message={error.message} onRetry={reset} />
    </div>
  );
}
```

Create this file in each route directory listed above.

**Step 2: Create loading boundary**

`app/(dashboard)/loading.tsx`:

```tsx
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
    </div>
  );
}
```

**Step 3: Final build verification**

Run: `npm run build`
Expected: Clean build, zero type errors, zero warnings.

Run: `npm run dev` and manually test all routes:
- `/` — Landing page
- `/dashboard` (or just the root of the dashboard group) — Dashboard with charts
- `/jobs` — Jobs list, search works, filters work, trigger job dialog works
- `/jobs/job-001` — Job detail with 5 tabs
- `/skills` — Skills registry
- `/chat` — Full page chat, can send messages
- `/pipelines` — Pipeline cards with stage visualization
- `/system` — System health with charts
- Chat drawer accessible from topbar on every page

**Step 4: Commit**

```bash
git add app/(dashboard)/
git commit -m "feat: add error boundaries and loading states"
```

---

## Task 15: Final Build and Verification

**Step 1: Full clean build**

```bash
rm -rf .next
npm run build
```

Expected: Successful build, no type errors.

**Step 2: Manual smoke test**

Run `npm run dev` and verify every page and interaction:
- Landing page loads, CTA links work
- Dashboard shows metrics, charts render, activity feed shows items
- Jobs page: search filters list, status filter works, triggered-by filter works, sort works
- Trigger Job: form validates, submit shows loading, new job appears in list
- Job detail: all 5 tabs render correctly, back link works
- Skills page: 6 skill cards, summary bar accurate, View Logs modal works
- Chat page: pre-populated messages, typing a message shows thinking state then response
- Chat drawer: opens from topbar, works same as full page
- Pipelines: cards render, stages visualized, expand/collapse works
- System Health: service cards, incident timeline, metric charts
- Error states: manually test by temporarily making an API function throw
- Empty states: temporarily return empty arrays from API
- Responsive: check at 1024px (sidebar collapses), 768px (sidebar icon-only), mobile (layout still works)

**Step 3: Final commit**

```bash
git add -A
git commit -m "chore: final cleanup and verification"
```
