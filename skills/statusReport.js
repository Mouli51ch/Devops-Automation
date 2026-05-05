const response = await fetch("http://devops-api:3000/jobs");
const data = await response.json();
const jobs = data.jobs || [];
const counts = jobs.reduce((acc, j) => { acc[j.status] = (acc[j.status] || 0) + 1; return acc; }, {});
if (jobs.length === 0) return "No jobs yet. Trigger one first.";
return `Job Status: done=${counts.done||0} running=${counts.running||0} failed=${counts.failed||0} queued=${counts.queued||0} | Total: ${jobs.length}`;