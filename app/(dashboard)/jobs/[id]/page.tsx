"use client";

import { use } from "react";
import { useJobStore } from "@/lib/job-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorCard } from "@/components/shared/error-card";
import { JobDetailHeader } from "@/components/jobs/job-detail-header";
import { JobOverviewTab } from "@/components/jobs/tabs/job-overview-tab";
import { JobLogsTab } from "@/components/jobs/tabs/job-logs-tab";
import { JobReasoningTab } from "@/components/jobs/tabs/job-reasoning-tab";
import { JobArtifactsTab } from "@/components/jobs/tabs/job-artifacts-tab";
import { JobEventsTab } from "@/components/jobs/tabs/job-events-tab";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = use(params);
  const { getJob } = useJobStore();
  const job = getJob(id);

  if (!job) {
    return (
      <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
        <ErrorCard message={`Job "${id}" not found`} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <JobDetailHeader job={job} />

      <Tabs defaultValue="overview">
        <TabsList className="grid grid-cols-5 w-full max-w-xl">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="logs">
            Logs
            {job.status === "running" && (
              <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            )}
          </TabsTrigger>
          <TabsTrigger value="reasoning">Reasoning</TabsTrigger>
          <TabsTrigger value="artifacts">Artifacts</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <JobOverviewTab job={job} />
        </TabsContent>
        <TabsContent value="logs" className="mt-5">
          <JobLogsTab logs={job.logs} />
        </TabsContent>
        <TabsContent value="reasoning" className="mt-5">
          <JobReasoningTab reasoning={job.reasoning} triggeredBy={job.triggeredBy} />
        </TabsContent>
        <TabsContent value="artifacts" className="mt-5">
          <JobArtifactsTab artifacts={job.artifacts} />
        </TabsContent>
        <TabsContent value="events" className="mt-5">
          <JobEventsTab events={job.events} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
