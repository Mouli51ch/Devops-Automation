# MCP Hub - OpenClaw Agent Workspace

This directory contains the OpenClaw AI agent workspace for the MCP Hub job runner system.

The agent connects to Telegram via the OpenClaw gateway and dispatches jobs to the MCP Hub backend API using MCP skills.

## Architecture

```
Telegram Message
    |
    v
OpenClaw Gateway  (reads HEARTBEAT.md, AGENTS.md, TOOLS.md)
    |
    v
MCP Skill Script  (skills/*.js  -- makes HTTP call to backend)
    |
    v
MCP Hub Backend API  (http://devops-api:3000)
    |
    v
Redis Queue  ->  devops-agent worker  ->  MongoDB log storage
```

## Skills

| Skill | Trigger phrase | What it does |
|---|---|---|
| `skills/triggerNetworkTest.js` | "network diagnostic" | Runs ping and curl checks |
| `skills/triggerSystemCheck.js` | "system check" | Runs uname, df, free |
| `skills/triggerJob.js` | custom job | Generic job with user-specified safe commands |
| `skills/statusReport.js` | "job status" | Returns counts of all jobs by status |
| `skills/analyzeError.js` | "analyze error" | Fetches logs of the most recent failed job |

## Setup

### Prerequisites

- Docker and Docker Compose
- An OpenClaw account and gateway running
- A Telegram bot token (from [@BotFather](https://t.me/BotFather))
- The MCP Hub backend running (see `../mcphub-backend/`)

### Configuration

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Then edit `.env`:

```
BOT_TOKEN=your_telegram_bot_token_here
BACKEND_URL=http://localhost:3000
```

### Install dependencies (for standalone telegram-bot.js only)

```bash
npm install
```

### Running the standalone bot (optional, not needed if using OpenClaw gateway)

```bash
npm start
```

## Notes

- Commands dispatched to the backend run inside the `devops-agent` Docker container.
- Each command in a job runs as a separate isolated process. Stateful commands like `cd` do not persist between commands.
- Safe commands: `echo`, `date`, `uname`, `df`, `free`, `ping`, `curl`, `whoami`, `hostname`.
- Avoid: `npm install`, `git clone`, or anything that writes to `/usr/src/app`.
