# UI Rebuild Design — Professional Mock Dashboard

**Date**: 2026-04-10
**Status**: Approved

## Context

AI Job Orchestration Platform using OpenClaw (AI agent framework) to manage, trigger, and monitor backend jobs via natural language. Current UI is ~65% complete with critical structural problems: useState SPA routing, scattered hardcoded data, non-functional search/filters, no loading/error/empty states.

## Architecture Flow

```
You (Telegram/Discord)
    -> OpenClaw Agent (runs 24/7)
    -> OpenClaw Skills (triggerJob.sh, readLogs.js, statusReport.js, etc.)
    -> MCP Hub Backend (Express + Jobs API + MongoDB)
    -> React Dashboard (this UI) reads job state
    -> OpenClaw sends status updates back via Telegram/Discord
```

Services: MCP Hub Backend, MongoDB, OpenClaw Agent, React Frontend. Redis is optional/not in MVP.

## 1. Routing — Next.js App Router

Replace useState SPA routing with file-based routes:

```
app/
├── layout.tsx                    # Root layout (html, body, fonts, Toaster)
├── page.tsx                      # Landing page (server component, OpenClaw-branded)
├── (dashboard)/
│   ├── layout.tsx                # Dashboard shell — sidebar + topbar + chat drawer
│   ├── page.tsx                  # Dashboard overview
│   ├── jobs/
│   │   ├── page.tsx              # Jobs list with working search/filters
│   │   └── [id]/page.tsx         # Job detail with 5 tabs
│   ├── pipelines/page.tsx
│   ├── skills/page.tsx           # OpenClaw Skills registry
│   ├── chat/page.tsx             # Full-page OpenClaw chat
│   └── system/page.tsx           # System health
```

- `(dashboard)` is a route group with shared layout (sidebar + topbar + chat drawer)
- Landing page is a server component
- Sidebar uses `Link` + `usePathname()` for active state
- Chat drawer lives in dashboard layout, accessible from every page

## 2. Data Layer

### Types (`lib/types.ts`)

- `Job` — id, name, status (completed|running|failed|queued|retrying), triggeredBy (openclaw|manual|cron), triggeredAt, duration, pipeline, logs, errorMessage, events, artifacts
- `OpenClawSkill` — id, name, type (shell|node), description, status (active|idle|scheduled), lastInvoked, invokedBy, executionCount, cronSchedule?
- `Pipeline` — id, name, description, stages[], lastRun, lastRunStatus, environment
- `SystemService` — id, name, status (healthy|degraded|down), latency, uptime, metadata
- `Incident` — id, service, description, severity, resolvedAt, resolution
- `ChatMessage` — id, role (user|agent), content, timestamp, skillUsed?
- `Activity` — id, type, message, timestamp, jobId?
- `DashboardMetrics` — totalJobs, successRate, activeSkills, avgDuration, jobsByDay[], statusDistribution

### Mock Data (`lib/mock-data.ts`)

- 15-20 jobs with mixed statuses and trigger sources
- 6 skills: triggerJob.sh, statusReport.js, readLogs.js, analyzeError.js, retryFailed.js, heartbeat.js
- 4-5 pipelines: staging-validation, production-deploy, test-suite, security-scan, db-migration
- 4 services (no Redis)
- 3-4 past incidents
- Pre-populated chat messages
- 7 days of job-over-time data

### Mock API (`lib/api.ts`)

All functions async with delay(). Supports filtering, search, sort. Makes backend swap trivial.

## 3. Component Organization

```
components/
├── ui/                  # shadcn primitives (untouched)
├── layout/              # sidebar, top-navbar, dashboard-shell
├── dashboard/           # metric-card, charts, activity-feed, system-health-summary, quick-actions
├── jobs/                # jobs-table, job-filters, trigger-job-dialog, tabs/
├── skills/              # skill-card, skill-status-badge, skill-log-modal
├── pipelines/           # pipeline-card, pipeline-stages
├── system/              # service-status-card, incident-timeline, system-metrics-charts
├── chat/                # openclaw-chat, chat-bubble, chat-input, chat-drawer
└── shared/              # status-badge, error-card, empty-state
```

Deleted: agents-page.tsx (replaced by Skills), old sidebar/top-navbar (rebuilt in layout/), old tabs/ dir (moved to jobs/tabs/).

## 4. Pages

### Landing (`/`)
- Server component. Hero: "AI-Powered DevOps via Natural Language"
- Features: NL Job Triggering, Skill-Based Automation, Live Chat, Pipeline Monitoring, Error Diagnosis, Scheduled Reports
- "How It Works": You (Telegram) -> OpenClaw Agent -> Skills -> MCP Hub Backend
- Architecture diagram: actual data flow

### Dashboard (`/dashboard`)
- 4 metric cards, donut chart (status distribution), area chart (jobs/7 days), activity feed, system health summary, quick actions

### Jobs (`/jobs`)
- Working filters: text search, status dropdown, triggeredBy dropdown, sort
- Clickable table rows -> `/jobs/[id]`
- Trigger Job dialog with react-hook-form + zod

### Job Detail (`/jobs/[id]`)
- 5 tabs: Overview, Logs (color-coded monospace), Reasoning (execution trace timeline), Artifacts, Events

### Skills (`/skills`)
- Summary bar + 6 skill cards with "View Logs" modal

### Chat (`/chat`)
- Full page + slide-out drawer from any dashboard page
- Pre-populated messages showing OpenClaw skill invocations
- Input appends canned responses after shimmer animation

### Pipelines (`/pipelines`)
- 4-5 cards, click to expand/modal showing horizontal stage flow

### System Health (`/system`)
- 4 service cards, OpenClaw card shows extra metadata, incident timeline, CPU/memory/disk charts

## 5. Shared Behavior

- **Loading**: Skeleton loaders matching content layout via `useAsyncData` hook
- **Error**: Alert destructive + retry via reusable ErrorCard
- **Empty**: Icon + message + CTA via reusable EmptyState
- **Status badges**: Consistent colors (green=completed/healthy, amber=running, red=failed, blue=queued, gray=idle)

## 6. Code Quality

- `ignoreBuildErrors: false`, fully typed, no `any`
- `"use client"` only where needed
- Page-level `error.tsx` error boundaries
- Animations under 300ms, ease-out

## 7. Responsive

- Sidebar: full (desktop), icon-only (tablet), bottom nav (mobile)
- Dashboard grid: 4-col -> 2-col -> 1-col
- Tables -> cards on mobile
- Chat drawer: full-width sheet on mobile

## 8. Removed

- Theme toggle (dark-only)
- Agents page (replaced by Skills)
- Old architecture references (GitHub/GitLab, Docker/K8s, generic agents)
- useState routing, PageType union
- `ignoreBuildErrors: true`
- Redis from system health
