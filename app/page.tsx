import Link from "next/link";
import {
  ArrowRight,
  Bot,
  MessageSquare,
  Zap,
  GitBranch,
  AlertTriangle,
  Clock,
  Wrench,
  Terminal,
  ChevronDown,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "NL Job Triggering",
    description:
      "Say 'run the validator for staging' and OpenClaw triggers it via triggerJob.sh — no dashboards, no config files.",
    color: "primary",
  },
  {
    icon: Wrench,
    title: "Skill-Based Automation",
    description:
      "Modular skills (shell scripts, Node.js) execute specific tasks. Compose them or add your own.",
    color: "accent",
  },
  {
    icon: Bot,
    title: "Live Chat Interface",
    description:
      "Real-time chat with OpenClaw — see which skills it invokes and why, right in Telegram or the dashboard.",
    color: "primary",
  },
  {
    icon: GitBranch,
    title: "Pipeline Monitoring",
    description:
      "Track pipeline stages, success rates, and run history across every environment.",
    color: "accent",
  },
  {
    icon: AlertTriangle,
    title: "Error Diagnosis",
    description:
      "OpenClaw reads logs and explains failures in plain language. Root cause in seconds, not hours.",
    color: "warning",
  },
  {
    icon: Clock,
    title: "Scheduled Reports",
    description:
      "Daily summaries and heartbeat checks delivered via Telegram on whatever schedule you set.",
    color: "success",
  },
];

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
  primary: { bg: "bg-primary/10", border: "border-primary/30", text: "text-primary" },
  accent: { bg: "bg-accent/10", border: "border-accent/30", text: "text-accent" },
  success: {
    bg: "bg-[color:var(--color-success)]/10",
    border: "border-[color:var(--color-success)]/30",
    text: "text-[color:var(--color-success)]",
  },
  warning: {
    bg: "bg-[color:var(--color-warning)]/10",
    border: "border-[color:var(--color-warning)]/30",
    text: "text-[color:var(--color-warning)]",
  },
};

const steps = [
  {
    number: "01",
    title: "You",
    subtitle: "Telegram / Discord",
    description: "Send a natural-language command like 'run the staging validator'.",
  },
  {
    number: "02",
    title: "OpenClaw Agent",
    subtitle: "Runs 24/7",
    description: "Parses your intent, picks the right skill, and executes it.",
  },
  {
    number: "03",
    title: "Skills",
    subtitle: "Shell + Node.js",
    description: "triggerJob.sh, readLogs.js, statusReport.js — modular units of automation.",
  },
  {
    number: "04",
    title: "MCP Hub Backend",
    subtitle: "Express + MongoDB",
    description: "Receives skill calls, manages job state, and streams status back.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Floating orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="landing-float absolute top-20 left-[10%] w-72 h-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="landing-float-delayed absolute top-[40%] right-[5%] w-80 h-80 rounded-full bg-accent/15 blur-3xl" />
        <div className="landing-pulse-glow absolute top-1/2 left-1/2 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* Top nav */}
      <header className="relative z-10 border-b border-border/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Bot size={18} className="text-primary" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">OpenClaw</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                AI Orchestration
              </div>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors"
          >
            Open Dashboard
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs font-semibold text-primary mb-6 landing-fade-in-up">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          AI-Powered DevOps • Now with natural language
        </div>

        <h1
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tighter mb-6 landing-fade-in-up"
          style={{ animationDelay: "100ms" }}
        >
          AI-Powered DevOps via{" "}
          <span className="landing-gradient-text bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Natural Language
          </span>
        </h1>

        <p
          className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 landing-fade-in-up"
          style={{ animationDelay: "200ms" }}
        >
          Tell OpenClaw what to do in plain English via Telegram or Discord. It handles the
          rest — triggering jobs, reading logs, diagnosing errors, and reporting back.
        </p>

        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-3 landing-fade-in-up"
          style={{ animationDelay: "300ms" }}
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30"
          >
            Go to Dashboard
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border bg-card/50 backdrop-blur-sm text-sm font-semibold hover:bg-card transition-colors"
          >
            <MessageSquare size={16} />
            Try the Chat
          </Link>
        </div>

        <div className="mt-16 landing-bounce text-muted-foreground">
          <ChevronDown size={24} className="mx-auto" />
        </div>
      </section>

      {/* Features grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
            What OpenClaw Can Do
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Six focused capabilities that turn your DevOps workflow into a conversation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const c = colorMap[f.color];
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group rounded-xl border border-border bg-card/50 backdrop-blur-sm p-6 hover:border-primary/40 hover:bg-card transition-all"
              >
                <div
                  className={`w-11 h-11 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon size={20} className={c.text} />
                </div>
                <h3 className="text-base font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">How It Works</h2>
          <p className="text-sm text-muted-foreground">Four steps from message to execution.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div key={s.number} className="relative">
              <div className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-6 h-full">
                <div className="text-4xl font-bold text-primary/30 mb-2">{s.number}</div>
                <h3 className="text-lg font-semibold mb-0.5">{s.title}</h3>
                <div className="text-[11px] uppercase tracking-wider text-accent mb-3 font-semibold">
                  {s.subtitle}
                </div>
                <p className="text-sm text-muted-foreground">{s.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 -right-3 w-6 h-6 items-center justify-center text-muted-foreground z-10">
                  <ArrowRight size={16} />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Architecture diagram */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">Architecture</h2>
          <p className="text-sm text-muted-foreground">The actual data flow, end to end.</p>
        </div>

        <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-8 space-y-6">
          {/* User */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-primary/10 border border-primary/30">
              <MessageSquare size={18} className="text-primary" />
              <div>
                <div className="text-sm font-semibold">You</div>
                <div className="text-[11px] text-muted-foreground">Telegram / Discord</div>
              </div>
            </div>
          </div>
          <div className="flex justify-center text-muted-foreground">
            <ChevronDown size={20} />
          </div>

          {/* OpenClaw Agent */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-accent/10 border border-accent/30">
              <Bot size={18} className="text-accent" />
              <div>
                <div className="text-sm font-semibold">OpenClaw Agent</div>
                <div className="text-[11px] text-muted-foreground">Runs 24/7 · Parses intent</div>
              </div>
            </div>
          </div>
          <div className="flex justify-center text-muted-foreground">
            <ChevronDown size={20} />
          </div>

          {/* Skills row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { name: "triggerJob.sh", icon: Zap },
              { name: "readLogs.js", icon: Terminal },
              { name: "statusReport.js", icon: Clock },
            ].map((s) => (
              <div
                key={s.name}
                className="flex flex-col items-center gap-2 p-3 rounded-lg bg-card border border-border"
              >
                <s.icon size={16} className="text-accent" />
                <div className="text-xs font-mono font-semibold">{s.name}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-center text-muted-foreground">
            <ChevronDown size={20} />
          </div>

          {/* Backend */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-primary/10 border border-primary/30">
              <GitBranch size={18} className="text-primary" />
              <div>
                <div className="text-sm font-semibold">MCP Hub Backend</div>
                <div className="text-[11px] text-muted-foreground">Express · MongoDB · Jobs API</div>
              </div>
            </div>
          </div>
          <div className="flex justify-center text-muted-foreground">
            <ChevronDown size={20} />
          </div>

          {/* Frontend */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-[color:var(--color-success)]/10 border border-[color:var(--color-success)]/30">
              <Zap size={18} className="text-[color:var(--color-success)]" />
              <div>
                <div className="text-sm font-semibold">React Dashboard</div>
                <div className="text-[11px] text-muted-foreground">Next.js · This UI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          Ready to talk to your infrastructure?
        </h2>
        <p className="text-sm text-muted-foreground mb-8 max-w-lg mx-auto">
          Open the dashboard to see mock jobs, skills, pipelines, and live chat with OpenClaw.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30"
        >
          Enter the Dashboard
          <ArrowRight size={16} />
        </Link>
        <div className="mt-16 text-xs text-muted-foreground">
          © 2026 OpenClaw · AI-Powered DevOps Orchestration
        </div>
      </section>
    </div>
  );
}
