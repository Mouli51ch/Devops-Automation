import type { AlertNotification } from "./types";

// Anchored to the same "now" reference as mock-data for consistency.
const NOW = new Date("2026-04-10T14:00:00Z").getTime();
const m = (minutes: number) => new Date(NOW - minutes * 60 * 1000).toISOString();
const h = (hours: number) => new Date(NOW - hours * 60 * 60 * 1000).toISOString();

export const mockAlerts: AlertNotification[] = [
  {
    id: "alert-001",
    severity: "critical",
    title: "Development branch CI is failing",
    message:
      "The development branch has been failing CI for the last 2 hours. analyzeError.js traced the root cause to a missing SESSION_SECRET env var introduced in commit 8f3e2a1 (\"refactor: swap auth middleware\"). All downstream deploys from development are blocked.",
    timestamp: h(2),
    source: "analyzeError.js",
    action: {
      label: "Ask OpenClaw to fix it",
      href: "/chat?ask=why%20is%20the%20development%20branch%20broken%3F",
    },
    read: false,
  },
  {
    id: "alert-002",
    severity: "critical",
    title: "job-005 failed: upstream 503",
    message:
      "staging-validation pipeline failed after 3 retry attempts. Upstream api-gateway returned HTTP 503 during the health check stage. Second failure on this pipeline in 24 hours.",
    timestamp: h(2.1),
    source: "statusReport.js",
    action: { label: "View job", href: "/jobs/job-005" },
    read: false,
  },
  {
    id: "alert-003",
    severity: "warning",
    title: "Elevated edge latency in eu-west-1",
    message:
      "React Frontend TTFB is averaging 280ms (baseline: 45ms). heartbeat.js is monitoring — not critical yet but trending upward for the last 35 minutes.",
    timestamp: m(35),
    source: "heartbeat.js",
    action: { label: "View system health", href: "/system" },
    read: false,
  },
  {
    id: "alert-004",
    severity: "info",
    title: "retryFailed.js recovered job-012",
    message:
      "The sessions-table migration that failed last night was automatically retried and is now running as job-013. Expected completion in ~3 minutes.",
    timestamp: m(9),
    source: "retryFailed.js",
    action: { label: "View job", href: "/jobs/job-013" },
    read: false,
  },
  {
    id: "alert-005",
    severity: "info",
    title: "6-hour status report posted",
    message:
      "statusReport.js posted its scheduled digest to the Telegram ops channel. 18 jobs tracked over the window, 11 completed successfully.",
    timestamp: m(35),
    source: "statusReport.js",
    read: true,
  },
  {
    id: "alert-006",
    severity: "info",
    title: "job-001 completed: staging validator",
    message:
      "Deploy staging validator completed in 21 minutes. All 3 stages passed. Artifacts uploaded to s3://mcp-hub-artifacts/job-001/.",
    timestamp: h(0.85),
    source: "statusReport.js",
    action: { label: "View job", href: "/jobs/job-001" },
    read: true,
  },
];
