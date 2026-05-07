"use client";

import { useCallback, useState } from "react";
import { Zap, CheckCircle2, Wrench, Clock } from "lucide-react";
import { useAsyncData } from "@/hooks/use-async-data";
import { fetchServices } from "@/lib/api";
import { useJobStore } from "@/lib/job-store";
import { MetricCard } from "@/components/dashboard/metric-card";
import { JobStatusChart } from "@/components/dashboard/job-status-chart";
import { JobsOverTimeChart } from "@/components/dashboard/jobs-over-time-chart";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { SystemHealthSummary } from "@/components/dashboard/system-health-summary";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { TriggerJobDialog } from "@/components/jobs/trigger-job-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCard } from "@/components/shared/error-card";
import { formatDuration } from "@/lib/format";

export default function DashboardPage() {
  const { metrics, activities } = useJobStore();
  const servicesState = useAsyncData(fetchServices);
  const [triggerOpen, setTriggerOpen] = useState(false);

  const onTriggerJob = useCallback(() => setTriggerOpen(true), []);

  if (servicesState.loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <Skeleton className="h-7 w-56 mb-2" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (servicesState.error || !servicesState.data) {
    return (
      <div className="p-6 lg:p-8">
        <ErrorCard message={servicesState.error ?? "Failed to load services"} onRetry={servicesState.refetch} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
        <p className="text-sm text-muted-foreground mt-1">
          OpenClaw is running 24/7 — here&apos;s what&apos;s happening across your infrastructure.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Jobs"
          value={metrics.totalJobs}
          trend={metrics.totalJobsTrend}
          icon={Zap}
          accent="primary"
        />
        <MetricCard
          title="Success Rate"
          value={`${metrics.successRate}%`}
          trend="Across all terminal states"
          icon={CheckCircle2}
          accent="success"
        />
        <MetricCard
          title="Active Skills"
          value={`${metrics.activeSkills}/${metrics.totalSkills}`}
          trend="OpenClaw skills online"
          icon={Wrench}
          accent="accent"
        />
        <MetricCard
          title="Avg Duration"
          value={formatDuration(metrics.avgDuration)}
          trend="Per completed job"
          icon={Clock}
          accent="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <JobStatusChart data={metrics.statusDistribution} />
        <JobsOverTimeChart data={metrics.jobsByDay} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ActivityFeed activities={activities} />
        </div>
        <div className="space-y-4">
          <SystemHealthSummary services={servicesState.data} />
          <QuickActions onTriggerJob={onTriggerJob} />
        </div>
      </div>

      <TriggerJobDialog open={triggerOpen} onOpenChange={setTriggerOpen} onJobTriggered={() => {}} />
    </div>
  );
}
