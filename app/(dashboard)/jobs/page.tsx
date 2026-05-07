"use client";

import { useState, useMemo } from "react";
import { Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobFilters } from "@/components/jobs/job-filters";
import { JobsTable } from "@/components/jobs/jobs-table";
import { TriggerJobDialog } from "@/components/jobs/trigger-job-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { useJobStore } from "@/lib/job-store";
import type { Job, JobFilters as JobFiltersType } from "@/lib/types";

function applyFilters(jobs: Job[], filters: JobFiltersType): Job[] {
  let result = [...jobs];
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (j) => j.name.toLowerCase().includes(q) || j.id.toLowerCase().includes(q),
    );
  }
  if (filters.status && filters.status !== "all") {
    result = result.filter((j) => j.status === filters.status);
  }
  if (filters.triggeredBy && filters.triggeredBy !== "all") {
    result = result.filter((j) => j.triggeredBy === filters.triggeredBy);
  }
  if (filters.sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  else if (filters.sort === "duration") result.sort((a, b) => b.duration - a.duration);
  else result.sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime());
  return result;
}

export default function JobsPage() {
  const { jobs: storeJobs } = useJobStore();
  const [filters, setFilters] = useState<JobFiltersType>({
    search: "",
    status: "all",
    triggeredBy: "all",
    sort: "date",
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = useMemo(() => applyFilters(storeJobs, filters), [storeJobs, filters]);

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Jobs</h2>
          <p className="text-sm text-muted-foreground mt-1">
            All pipeline runs, filterable by status, trigger source, and more.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus size={14} className="mr-1.5" />
          Trigger Job
        </Button>
      </div>

      <JobFilters filters={filters} onFilterChange={setFilters} />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Inbox}
            title="No jobs match your filters"
            description="Try clearing filters or trigger a new job."
            action={{
              label: "Trigger Job",
              onClick: () => setDialogOpen(true),
            }}
          />
        </div>
      ) : (
        <div>
          <div className="text-xs text-muted-foreground mb-3">
            Showing {filtered.length} job{filtered.length !== 1 && "s"}
          </div>
          <JobsTable jobs={filtered} />
        </div>
      )}

      <TriggerJobDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onJobTriggered={() => {
          /* Store handles it; this page will re-render automatically. */
        }}
      />
    </div>
  );
}
