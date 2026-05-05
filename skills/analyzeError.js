const listResponse = await fetch("http://devops-api:3000/jobs?limit=50");
const listData = await listResponse.json();
const jobs = listData.jobs || [];

const failedJob = jobs.find(j => j.status === 'failed');
if (!failedJob) return "No failed jobs found in the recent history.";

const detailResponse = await fetch(`http://devops-api:3000/jobs/${failedJob.id}`);
const detailData = await detailResponse.json();

if (!detailData.job) return `Could not fetch details for job ID: ${failedJob.id}`;

return `Analysis for failed job ${failedJob.id}:
Name: ${detailData.job.name}
Error: ${detailData.job.error || 'Unknown error'}
Logs:
${detailData.job.logs ? detailData.job.logs.slice(-1000) : 'No logs available.'}`;
