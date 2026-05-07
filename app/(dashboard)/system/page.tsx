"use client";

import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useAsyncData } from "@/hooks/use-async-data";
import { fetchServices, fetchIncidents, fetchSystemMetrics } from "@/lib/api";
import { ServiceStatusCard } from "@/components/system/service-status-card";
import { IncidentTimeline } from "@/components/system/incident-timeline";
import { SystemMetricsCharts } from "@/components/system/system-metrics-charts";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCard } from "@/components/shared/error-card";

export default function SystemPage() {
  const servicesState = useAsyncData(fetchServices);
  const incidentsState = useAsyncData(fetchIncidents);
  const metricsState = useAsyncData(fetchSystemMetrics);

  const loading = servicesState.loading || incidentsState.loading || metricsState.loading;
  const error = servicesState.error || incidentsState.error || metricsState.error;

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (error || !servicesState.data || !incidentsState.data || !metricsState.data) {
    return (
      <div className="p-6 lg:p-8">
        <ErrorCard
          message={error ?? "Failed to load system health"}
          onRetry={() => {
            servicesState.refetch();
            incidentsState.refetch();
            metricsState.refetch();
          }}
        />
      </div>
    );
  }

  const services = servicesState.data;
  const anyDown = services.some((s) => s.status === "down");
  const anyDegraded = services.some((s) => s.status === "degraded");
  const overallStatus = anyDown ? "critical" : anyDegraded ? "degraded" : "healthy";

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">System Health</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Live status of backend services, OpenClaw Agent, and infrastructure metrics.
        </p>
      </div>

      <div
        className={`rounded-xl border p-4 flex items-center gap-3 ${
          overallStatus === "healthy"
            ? "border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/5"
            : "border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/5"
        }`}
      >
        {overallStatus === "healthy" ? (
          <CheckCircle2 className="text-[color:var(--color-success)]" size={20} />
        ) : (
          <AlertTriangle className="text-[color:var(--color-warning)]" size={20} />
        )}
        <div>
          <div className="text-sm font-semibold">
            {overallStatus === "healthy"
              ? "All systems operational"
              : overallStatus === "degraded"
                ? "Partial service degradation"
                : "Major outage in progress"}
          </div>
          <div className="text-xs text-muted-foreground">
            {services.length} services monitored · {incidentsState.data.length} incidents tracked
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((s) => (
          <ServiceStatusCard key={s.id} service={s} />
        ))}
      </div>

      <IncidentTimeline incidents={incidentsState.data} />

      <SystemMetricsCharts data={metricsState.data} />
    </div>
  );
}
