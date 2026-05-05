const response = await fetch("http://devops-api:3000/trigger", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ 
    name: "network-diagnostic", 
    commands: ["echo 'Running Network Diagnostic...'", "ping -c 4 google.com", "curl -I https://github.com", "echo 'Network check complete.'"] 
  })
});
const data = await response.json();
if (!data.ok) return `Error: ${data.error || JSON.stringify(data)}`;
return `Network Diagnostic Job triggered. ID: ${data.id}, Status: ${data.status}`;
