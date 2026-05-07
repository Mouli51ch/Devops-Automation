const response = await fetch("http://devops-api:3000/trigger", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ 
    name: "login-check", 
    commands: ["echo 'Running Login & Time Check...'", "whoami", "date", "uptime", "echo 'Check complete.'"] 
  })
});
const data = await response.json();
if (!data.ok) return `Error: ${data.error || JSON.stringify(data)}`;
return `Login Check Job triggered. ID: ${data.id}, Status: ${data.status}`;
