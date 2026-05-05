// Generic job trigger skill - used when the user specifies custom commands.
// IMPORTANT: Commands must be stateless. Each command runs as a separate isolated process.
// Safe: echo, date, uname, df, free, ping, curl, whoami, hostname, env, ls /tmp
// Unsafe: npm install, anything that writes to /usr/src/app

const jobName = (typeof args !== 'undefined' && args.name) ? args.name : "telegram-job";
const jobCommands = (typeof args !== 'undefined' && args.commands && args.commands.length > 0)
  ? args.commands
  : ["echo 'Job started'", "date", "uname -a", "echo 'Job complete'"];

const response = await fetch("http://devops-api:3000/trigger", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: jobName, commands: jobCommands })
});
const data = await response.json();
if (!data.ok) return `Error: ${data.error || JSON.stringify(data)}`;
return `Job triggered. ID: ${data.id}, Status: ${data.status}`;