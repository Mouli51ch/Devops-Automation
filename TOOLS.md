# TOOLS.md - MCP Hub Operator

## MCP Hub Skills

You are the AI operator for an MCP Hub job runner system.
The backend runs at `http://devops-api:3000` inside Docker.

### trigger-network-test
- **What it does:** Queues a network diagnostic job (ping and curl).
- **When to use:** User says "trigger a network diagnostic" or "check network".
- **How to call:** `await skill('skills/triggerNetworkTest.js')`

### trigger-system-check
- **What it does:** Queues a system health check job (uname, df, free).
- **When to use:** User says "run a system info job" or "system check".
- **How to call:** `await skill('skills/triggerSystemCheck.js')`

### trigger-login-check
- **What it does:** Queues a login and time check job (whoami, date, uptime).
- **When to use:** User says "who is logged in" or "what time is it".
- **How to call:** `await skill('skills/triggerLoginCheck.js')`

### status-report
- **What it does:** Fetches all jobs and returns counts by status.
- **When to use:** User asks "status", "what is running".
- **How to call:** `await skill('skills/statusReport.js')`

### analyze-error
- **What it does:** Fetches the most recent failed job and retrieves its logs for analysis.
- **When to use:** User asks "why did it fail", "check errors".
- **How to call:** `await skill('skills/analyzeError.js')`
