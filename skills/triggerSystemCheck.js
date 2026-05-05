const response = await fetch("http://devops-api:3000/trigger", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ 
    name: "system-check", 
    commands: ["echo 'Running System Health Check...'", "uname -a", "df -h", "free -m", "echo 'System check complete.'"] 
  })
});
const data = await response.json();
if (!data.ok) return `Error: ${data.error || JSON.stringify(data)}`;
return `System Check Job triggered. ID: ${data.id}, Status: ${data.status}`;
