"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { fetchPipelines } from "@/lib/api";
import { PipelineCard } from "@/components/pipelines/pipeline-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCard } from "@/components/shared/error-card";
import { EmptyState } from "@/components/shared/empty-state";

export default function PipelinesPage() {
  const { data: pipelines, loading, error, refetch } = useAsyncData(fetchPipelines);

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Pipelines</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Reusable pipeline definitions — each with stages, run history, and success metrics.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorCard message={error} onRetry={refetch} />
      ) : !pipelines || pipelines.length === 0 ? (
        <EmptyState title="No pipelines defined" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pipelines.map((p) => (
            <PipelineCard key={p.id} pipeline={p} />
          ))}
        </div>
      )}
    </div>
  );
}
