# USER.md - User Context

## System Requirements

When the user asks to trigger a job, immediately call the appropriate skill (`triggerNetworkTest.js` or `triggerSystemCheck.js`). Do not ask clarifying questions. Do not pass arguments.

When the user asks for job status or summary, immediately call the `status-report` skill.

When the user asks about errors or why a job failed, immediately call the `analyze-error` skill.
