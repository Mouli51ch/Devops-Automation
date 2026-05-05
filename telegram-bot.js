/**
 * MCP Hub Telegram Bot - keyword-based dispatcher
 * Run: node telegram-bot.js
 * Requires Node 18+ (uses built-in fetch)
 * Requires: npm install dotenv
 */

require('dotenv').config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

if (!BOT_TOKEN) {
  console.error("ERROR: BOT_TOKEN is not set. Copy .env.example to .env and fill in your token.");
  process.exit(1);
}

let offset = 0;

// Keyword to action mapping
function classify(text) {
  const t = text.toLowerCase();
  if (/trigger|run|start|kick off|fire/.test(t) && /job|task|build|pipeline/.test(t)) return "trigger";
  if (/status|summary|how many|what is running|jobs/.test(t)) return "status";
  if (/help/.test(t)) return "help";
  return null;
}

// Backend calls
async function triggerJob(jobName = "telegram-job") {
  const r = await fetch(`${BACKEND_URL}/trigger`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: jobName, commands: ["echo Hello from Telegram bot", "date"] }),
  });
  return r.json();
}

async function getStatus() {
  const r = await fetch(`${BACKEND_URL}/jobs`);
  return r.json();
}

// Telegram helpers
async function sendMessage(chatId, text) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
  });
}

async function getUpdates() {
  const r = await fetch(`${TELEGRAM_API}/getUpdates?offset=${offset}&timeout=20`);
  const data = await r.json();
  return data.ok ? data.result : [];
}

// Message handler
async function handleMessage(chatId, text) {
  const action = classify(text);

  if (action === "trigger") {
    await sendMessage(chatId, "Triggering job...");
    try {
      const data = await triggerJob();
      if (data.ok) {
        await sendMessage(chatId, `Job triggered.\nID: \`${data.id}\`\nStatus: ${data.status}`);
      } else {
        await sendMessage(chatId, `Error: ${data.error}`);
      }
    } catch (e) {
      await sendMessage(chatId, `Could not reach backend: ${e.message}`);
    }

  } else if (action === "status") {
    await sendMessage(chatId, "Fetching job status...");
    try {
      const data = await getStatus();
      const jobs = data.jobs || [];
      if (jobs.length === 0) {
        await sendMessage(chatId, "No jobs yet. Say *trigger a job* to create one.");
      } else {
        const counts = jobs.reduce((a, j) => { a[j.status] = (a[j.status] || 0) + 1; return a; }, {});
        const lines = Object.entries(counts).map(([s, n]) => `  * ${s}: ${n}`).join("\n");
        await sendMessage(chatId, `*Job Status* (${jobs.length} total)\n${lines}`);
      }
    } catch (e) {
      await sendMessage(chatId, `Could not reach backend: ${e.message}`);
    }

  } else if (action === "help") {
    await sendMessage(chatId,
      `*MCP Hub Bot*\n\n` +
      `Supported commands:\n` +
      `* "trigger a job" - creates and queues a job\n` +
      `* "job status" - shows counts by status\n` +
      `* "help" - shows this message`
    );

  } else {
    await sendMessage(chatId,
      `Command not recognized. Try:\n* "trigger a job"\n* "job status"\n* "help"`
    );
  }
}

// Poll loop
async function poll() {
  console.log(`MCP Hub bot started: @devautbot`);
  console.log(`Backend: ${BACKEND_URL}`);
  console.log(`Send "trigger a job" or "job status" in Telegram\n`);

  while (true) {
    try {
      const updates = await getUpdates();
      for (const update of updates) {
        offset = update.update_id + 1;
        const msg = update.message;
        if (msg?.text) {
          console.log(`[${new Date().toISOString()}] ${msg.from.username || msg.from.first_name}: ${msg.text}`);
          await handleMessage(msg.chat.id, msg.text);
        }
      }
    } catch (e) {
      console.error("Poll error:", e.message);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

poll();
