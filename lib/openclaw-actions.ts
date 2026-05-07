import type { LucideIcon } from "lucide-react";
import {
  Brain,
  Wrench,
  Terminal,
  Database,
  Send,
  GitBranch,
  FileSearch,
  AlertTriangle,
  Lightbulb,
  Activity,
  RefreshCw,
  CheckCircle2,
  Bot,
  MessageSquare,
  Server,
} from "lucide-react";

export interface ActionStep {
  label: string;
  detail: string;
  command?: string;
  icon: LucideIcon;
  durationMs: number;
}

export interface FollowUp {
  intent: string;
  branch?: string;
  pipeline?: string;
  failedJobId?: string;
  // Human-readable hint for what the user can say to trigger this.
  hint?: string;
}

export interface OpenClawAction {
  intent: string;
  title: string;
  subtitle: string;
  skill: string;
  steps: ActionStep[];
  // Response content rendered into the chat after the action completes.
  response: string;
  // If present, the agent is offering a deferred action. An affirmative
  // reply from the user ("fix it", "yes", "do it") will execute this.
  followUp?: FollowUp;
}

export interface ActionContext {
  jobId?: string;
  jobName?: string;
  // Optional override: skip detectIntent and use this intent directly.
  intent?: string;
  branch?: string;
  pipeline?: string;
  failedJobId?: string;
}

export function isAffirmative(text: string): boolean {
  return /^(yes|yeah|yep|yup|sure|ok(ay)?|do it|fix it|fix that|go ahead|please|let'?s go|run it|try it|retry it|do that|go for it|proceed|resolve|do so|apply it|apply the fix|sure thing|absolutely|of course|yes please)\b/i.test(
    text.trim(),
  );
}

export function detectIntent(text: string): OpenClawAction["intent"] {
  const t = text.toLowerCase();

  // Branch diagnosis — "check the development branch", "why broken"
  if (
    (/(check|inspect|look at|investigate|diagnose)/.test(t) && /(branch|develop|main|staging|master|dev)/.test(t)) ||
    /(why.*(broken|failing|failed|break))/.test(t) ||
    /(what.*(broke|broken|wrong|happened))/.test(t)
  ) {
    return "diagnose_branch";
  }

  // Retry failed jobs
  if (/(retry|rerun|re-run|try again)/.test(t)) {
    return "retry_failed";
  }

  // Status report
  if (/(status|summary|report|how are (things|we))/.test(t)) {
    return "status_report";
  }

  // Read logs
  if (/(logs?|output|traces?)/.test(t) && /(read|show|get|fetch|pull|tail|see)/.test(t)) {
    return "read_logs";
  }

  // Heartbeat / health check
  if (/(heartbeat|health|ping|alive|up and running|services? (up|ok|healthy))/.test(t)) {
    return "heartbeat";
  }

  // Analyze / diagnose error without branch context
  if (/(analy[sz]e|diagnose|root cause|explain)/.test(t) && /(error|failure|exception|crash)/.test(t)) {
    return "analyze_error";
  }

  // Trigger/start a job
  if (/(trigger|start|run|execute|kick ?off|launch|deploy)/.test(t)) {
    return "trigger_job";
  }

  return "chat";
}

export function extractBranch(text: string): string {
  const t = text.toLowerCase();
  if (/development|dev\b/.test(t)) return "development";
  if (/staging/.test(t)) return "staging";
  if (/production|prod\b/.test(t)) return "main";
  if (/master/.test(t)) return "master";
  return "main";
}

export function extractPipeline(text: string): string {
  const t = text.toLowerCase();
  if (/staging.*valid|valid.*staging/.test(t)) return "staging-validation";
  if (/production.*deploy|prod.*deploy|deploy.*prod/.test(t)) return "production-deploy";
  if (/security|scan/.test(t)) return "security-scan";
  if (/test|regression|smoke/.test(t)) return "test-suite";
  if (/migrat|db/.test(t)) return "db-migration";
  return "test-suite";
}

export function generateJobName(text: string, pipeline: string): string {
  const t = text.toLowerCase();
  const titled = pipeline
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  if (/deploy/.test(t)) return `Deploy — ${titled}`;
  if (/scan|security/.test(t)) return `Scan — ${titled}`;
  if (/migrat/.test(t)) return `Migration — ${titled}`;
  if (/test|regression|smoke/.test(t)) return `${titled} run`;
  return `${titled} run`;
}

export function buildAction(userText: string, ctx: ActionContext = {}): OpenClawAction {
  const intent = ctx.intent ?? detectIntent(userText);

  switch (intent) {
    case "diagnose_branch": {
      const branch = extractBranch(userText);
      return {
        intent,
        title: `Diagnosing the ${branch} branch`,
        subtitle: "Figuring out why it's broken",
        skill: "analyzeError.js",
        steps: [
          {
            label: "Parsing your request",
            detail: `"check ${branch} branch, why is it broken?"`,
            icon: Brain,
            durationMs: 1500,
          },
          {
            label: "Cloning repository",
            detail: "git@github.com:your-org/platform.git",
            command: `git clone --depth 50 --branch ${branch}`,
            icon: GitBranch,
            durationMs: 2100,
          },
          {
            label: "Inspecting recent commits",
            detail: `Reading last 10 commits on ${branch}`,
            command: `git log --oneline -n 10 ${branch}`,
            icon: FileSearch,
            durationMs: 1950,
          },
          {
            label: "Fetching CI logs",
            detail: "Pulling latest pipeline run from MCP Hub",
            command: `readLogs.js --branch=${branch} --last=1`,
            icon: Terminal,
            durationMs: 2100,
          },
          {
            label: "Analyzing failure",
            detail: "Extracting error frames and stack traces",
            command: "analyzeError.js --llm=claude-opus-4-6",
            icon: AlertTriangle,
            durationMs: 2400,
          },
          {
            label: "Root cause identified",
            detail: "Posting diagnosis back to chat",
            icon: Lightbulb,
            durationMs: 1600,
          },
        ],
        response: `I dug into the \`${branch}\` branch. Here's what I found:

**Root cause:** The last CI run on \`${branch}\` failed at the *Integration Tests* stage. A recent commit (\`8f3e2a1\` — "refactor: swap auth middleware") removed a required env var \`SESSION_SECRET\` from the test runner config.

**Error signature:**
\`\`\`
FATAL: SESSION_SECRET is undefined
  at auth-middleware.ts:42
  at IntegrationTestRunner.setup()
\`\`\`

**Suggested fix:** Restore \`SESSION_SECRET\` in \`.github/workflows/ci.yml\`.

Say **"fix it"** and I'll push the fix commit and re-run CI automatically — or **"no"** to leave it alone.`,
        followUp: {
          intent: "apply_fix",
          branch,
          hint: "fix it",
        },
      };
    }

    case "trigger_job": {
      const pipeline = extractPipeline(userText);
      const jobId = ctx.jobId ?? "job-019";
      return {
        intent,
        title: `Triggering ${pipeline}`,
        subtitle: "Routing through OpenClaw skills",
        skill: "triggerJob.sh",
        steps: [
          {
            label: "Parsing your request",
            detail: `Intent: trigger pipeline "${pipeline}"`,
            icon: Brain,
            durationMs: 1400,
          },
          {
            label: "Selecting skill",
            detail: "triggerJob.sh matched",
            icon: Wrench,
            durationMs: 1300,
          },
          {
            label: "Calling MCP Hub Backend",
            detail: "POST /trigger on mcp-hub.internal:4000",
            command: `triggerJob.sh --pipeline=${pipeline} --env=staging`,
            icon: Send,
            durationMs: 2100,
          },
          {
            label: "Writing job state",
            detail: `MongoDB: inserted ${jobId}`,
            command: `db.jobs.insertOne({ _id: "${jobId}", status: "queued" })`,
            icon: Database,
            durationMs: 1750,
          },
          {
            label: "Notifying Telegram",
            detail: "Queue confirmation sent",
            icon: MessageSquare,
            durationMs: 1300,
          },
        ],
        response: `Done. I triggered \`${pipeline}\` via \`triggerJob.sh --pipeline=${pipeline} --env=staging\`.

**Job ID:** [${jobId}](/jobs/${jobId})
**Status:** queued → executing now
**Pipeline:** ${pipeline}

Click the ID above to watch it run in real time — you'll see stages progress and logs stream in live. I'll ping you the moment it finishes.`,
      };
    }

    case "apply_fix": {
      const branch = ctx.branch ?? "development";
      const jobId = ctx.jobId ?? "job-019";
      return {
        intent,
        title: `Fixing the ${branch} branch`,
        subtitle: "Applying the patch and re-running CI",
        skill: "triggerJob.sh",
        steps: [
          {
            label: "Resuming context",
            detail: "Continuing from the previous diagnosis",
            icon: Brain,
            durationMs: 1400,
          },
          {
            label: "Applying the fix",
            detail: "Restoring SESSION_SECRET in .github/workflows/ci.yml",
            icon: Wrench,
            durationMs: 1850,
          },
          {
            label: "Committing change",
            detail: "Creating fix commit a7f2c9d",
            command: `git commit -am "fix: restore SESSION_SECRET in CI workflow"`,
            icon: FileSearch,
            durationMs: 1750,
          },
          {
            label: "Pushing to branch",
            detail: `origin/${branch}`,
            command: `git push origin ${branch}`,
            icon: GitBranch,
            durationMs: 2100,
          },
          {
            label: "Triggering CI re-run",
            detail: "Kicking off test-suite pipeline",
            command: `triggerJob.sh --pipeline=test-suite --env=staging --branch=${branch}`,
            icon: Send,
            durationMs: 2100,
          },
          {
            label: "Writing job state",
            detail: `MongoDB: inserted ${jobId}`,
            command: `db.jobs.insertOne({ _id: "${jobId}", status: "queued" })`,
            icon: Database,
            durationMs: 1750,
          },
          {
            label: "Job registered",
            detail: "Worker picking it up",
            icon: CheckCircle2,
            durationMs: 1400,
          },
        ],
        response: `Done. Pushed the fix to \`${branch}\` and triggered a CI re-run.

**Job ID:** [${jobId}](/jobs/${jobId})
**Pipeline:** test-suite
**Commit:** \`a7f2c9d\` — fix: restore SESSION_SECRET in CI workflow

Click the ID to watch it run. If this one passes, the \`${branch}\` branch is unblocked.`,
      };
    }

    case "read_logs": {
      return {
        intent,
        title: "Reading logs",
        subtitle: "Pulling the latest job output",
        skill: "readLogs.js",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent: read job logs",
            icon: Brain,
            durationMs: 1300,
          },
          {
            label: "Selecting skill",
            detail: "readLogs.js matched",
            icon: Wrench,
            durationMs: 1200,
          },
          {
            label: "Querying MCP Hub",
            detail: "Fetching latest job + log stream",
            command: "readLogs.js --job=latest --lines=50",
            icon: Terminal,
            durationMs: 2100,
          },
          {
            label: "Filtering by level",
            detail: "Keeping WARN, ERROR, FATAL",
            icon: FileSearch,
            durationMs: 1600,
          },
          {
            label: "Summarizing",
            detail: "Building readable digest",
            icon: Lightbulb,
            durationMs: 1500,
          },
        ],
        response: `Pulled logs for \`job-005\` (latest failed run on \`staging-validation\`).

**3 relevant lines:**
\`\`\`
WARN  Health check endpoint returned 503
ERROR Upstream dependency unavailable (api-gateway)
FATAL Pipeline aborted after 3 retry attempts
\`\`\`

**Summary:** The \`api-gateway\` was flapping for ~90 seconds around 11:55 UTC. The retry logic gave up at 3 attempts. A manual retry now should work — want me to kick one off?`,
      };
    }

    case "status_report": {
      return {
        intent,
        title: "Generating status report",
        subtitle: "Aggregating job + service health",
        skill: "statusReport.js",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent: system-wide status",
            icon: Brain,
            durationMs: 1200,
          },
          {
            label: "Selecting skill",
            detail: "statusReport.js matched",
            icon: Wrench,
            durationMs: 1200,
          },
          {
            label: "Fetching jobs from MCP Hub",
            detail: "Last 24 hours",
            command: "statusReport.js --window=24h",
            icon: Database,
            durationMs: 1850,
          },
          {
            label: "Pinging services",
            detail: "MCP Hub · MongoDB · OpenClaw Agent",
            command: "heartbeat.js --all",
            icon: Activity,
            durationMs: 1950,
          },
          {
            label: "Composing report",
            detail: "Markdown digest ready",
            icon: CheckCircle2,
            durationMs: 1400,
          },
        ],
        response: `**System status — last 24h**

**Jobs:** 18 total · ✅ 11 completed · 🟡 3 running · ❌ 2 failed · ⏳ 2 queued
**Success rate:** 78% (down 4% vs last week)
**Active skills:** 3/6 — \`triggerJob.sh\`, \`statusReport.js\`, \`retryFailed.js\`

**Services:** All 4 healthy. MCP Hub @ 23ms, MongoDB @ 8ms, OpenClaw Agent connected (Telegram).

**Notable incidents:** job-005 and job-012 both failed — both are already retrying. Edge latency elevated in eu-west-1 (monitoring, not critical).`,
      };
    }

    case "retry_failed": {
      return {
        intent,
        title: "Retrying failed jobs",
        subtitle: "Finding and re-running them",
        skill: "retryFailed.js",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent: retry failed jobs",
            icon: Brain,
            durationMs: 1200,
          },
          {
            label: "Selecting skill",
            detail: "retryFailed.js matched",
            icon: Wrench,
            durationMs: 1200,
          },
          {
            label: "Scanning recent failures",
            detail: "Last 24h, status=failed",
            command: "retryFailed.js --window=24h",
            icon: FileSearch,
            durationMs: 1850,
          },
          {
            label: "Re-triggering",
            detail: "job-005, job-012",
            command: "triggerJob.sh --retry --id=job-005",
            icon: RefreshCw,
            durationMs: 2100,
          },
          {
            label: "Registered",
            detail: "New IDs assigned, queued for execution",
            icon: CheckCircle2,
            durationMs: 1400,
          },
        ],
        response: `Retried 2 failed jobs:
- \`job-005\` (staging-validation) → **job-019**
- \`job-012\` (db-migration) → **job-013** (already retrying)

Both queued. Historically these retry paths succeed ~87% of the time. I'll ping you when they finish.`,
      };
    }

    case "heartbeat": {
      return {
        intent,
        title: "Checking service health",
        subtitle: "Pinging every component",
        skill: "heartbeat.js",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent: health check",
            icon: Brain,
            durationMs: 1200,
          },
          {
            label: "Pinging MCP Hub Backend",
            detail: "GET /health",
            command: "curl -s mcp-hub.internal:4000/health",
            icon: Server,
            durationMs: 1600,
          },
          {
            label: "Pinging MongoDB",
            detail: "db.adminCommand({ ping: 1 })",
            icon: Database,
            durationMs: 1500,
          },
          {
            label: "Checking OpenClaw Agent",
            detail: "Telegram webhook + skills loaded",
            icon: Bot,
            durationMs: 1600,
          },
          {
            label: "All services healthy",
            detail: "No anomalies detected",
            icon: CheckCircle2,
            durationMs: 1400,
          },
        ],
        response: `Heartbeat complete — **all systems green.**

| Service | Latency | Status |
|---|---|---|
| MCP Hub Backend | 23ms | ✅ healthy |
| MongoDB | 8ms | ✅ healthy |
| OpenClaw Agent | 12ms | ✅ connected (Telegram) |
| React Frontend | 45ms | ✅ healthy |

No anomalies. Next heartbeat in 5 minutes.`,
      };
    }

    case "analyze_error": {
      return {
        intent,
        title: "Analyzing error",
        subtitle: "Finding the root cause",
        skill: "analyzeError.js",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent: diagnose error",
            icon: Brain,
            durationMs: 1300,
          },
          {
            label: "Fetching logs",
            detail: "Latest failed job",
            command: "readLogs.js --job=latest --status=failed",
            icon: Terminal,
            durationMs: 1950,
          },
          {
            label: "Extracting stack frames",
            detail: "Found 3 relevant frames",
            icon: FileSearch,
            durationMs: 1600,
          },
          {
            label: "Running LLM analysis",
            detail: "Model: claude-opus-4-6",
            command: "analyzeError.js --llm=claude-opus-4-6",
            icon: Brain,
            durationMs: 2500,
          },
          {
            label: "Root cause found",
            detail: "Generating fix suggestion",
            icon: Lightbulb,
            durationMs: 1500,
          },
        ],
        response: `**Root cause (job-005, staging-validation):** Upstream \`api-gateway\` returned HTTP 503 during the health check stage. The pipeline retried 3 times with exponential backoff, all failed.

**Why:** \`api-gateway\` was temporarily flapping (likely tied to the MongoDB replica re-election at 11:52 UTC).

**Recommended fix:** A manual retry now should succeed — the upstream has been stable for 18 minutes. If you want, I can kick off \`retryFailed.js\` right now.`,
      };
    }

    default:
      return {
        intent: "chat",
        title: "Thinking",
        subtitle: "Routing your message",
        skill: "reasoning",
        steps: [
          {
            label: "Parsing your request",
            detail: "Intent classifier running",
            icon: Brain,
            durationMs: 1400,
          },
          {
            label: "Searching context",
            detail: "Recent jobs, skills, incidents",
            icon: FileSearch,
            durationMs: 1850,
          },
          {
            label: "Composing response",
            detail: "Generating answer",
            icon: Lightbulb,
            durationMs: 1600,
          },
        ],
        response: `I'm not sure I caught a specific command in that. I can help with: **triggering jobs**, **checking a branch** for failures, **reading logs**, **retrying failed jobs**, **status reports**, or **health checks**. Try something like *"check the development branch, why is it broken?"* or *"run the staging validator."*`,
      };
  }
}
