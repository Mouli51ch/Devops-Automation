"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockPipelines } from "@/lib/mock-data";
import { useJobStore } from "@/lib/job-store";
import type { Job } from "@/lib/types";

const triggerJobSchema = z.object({
  name: z.string().min(1, "Job name is required"),
  pipeline: z.string().min(1, "Select a pipeline"),
  environment: z.enum(["staging", "production", "development"]),
  naturalLanguage: z.string().optional(),
});

type TriggerJobForm = z.infer<typeof triggerJobSchema>;

interface TriggerJobDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJobTriggered: (job: Job) => void;
}

export function TriggerJobDialog({ open, onOpenChange, onJobTriggered }: TriggerJobDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const { createJob } = useJobStore();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TriggerJobForm>({
    resolver: zodResolver(triggerJobSchema),
    defaultValues: { name: "", pipeline: "", environment: "staging" },
  });

  const pipeline = watch("pipeline");
  const environment = watch("environment");

  const onSubmit = async (values: TriggerJobForm) => {
    setSubmitting(true);
    try {
      // Simulate network call
      await new Promise((r) => setTimeout(r, 800));
      const nowIso = new Date().toISOString();
      const newJob = createJob({
        name: values.name,
        pipeline: values.pipeline,
        environment: values.environment,
        triggeredBy: "manual",
        reasoning: [
          {
            label: "Dashboard UI",
            description: "Job triggered from the Trigger Job dialog",
            timestamp: nowIso,
            status: "completed",
          },
          {
            label: "Backend /trigger",
            description: "POST request sent to MCP Hub",
            timestamp: nowIso,
            status: "completed",
          },
          {
            label: "MongoDB",
            description: "Job state written to database",
            timestamp: nowIso,
            status: "completed",
          },
          {
            label: "Queue",
            description: "Worker picking up the job",
            timestamp: nowIso,
            status: "active",
          },
        ],
      });
      toast.success("Job queued successfully", {
        description: `${newJob.id} — ${newJob.name}`,
      });
      onJobTriggered(newJob);
      reset();
      onOpenChange(false);
    } catch (e) {
      toast.error("Failed to trigger job", {
        description: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Trigger a Job</DialogTitle>
          <DialogDescription>
            Queue a new pipeline run. OpenClaw will execute it and report back.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Job name
            </label>
            <Input placeholder="e.g. Staging validator run" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pipeline
            </label>
            <Select
              value={pipeline}
              onValueChange={(v) => setValue("pipeline", v, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select pipeline" />
              </SelectTrigger>
              <SelectContent>
                {mockPipelines.map((p) => (
                  <SelectItem key={p.id} value={p.name}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.pipeline && (
              <p className="text-xs text-destructive">{errors.pipeline.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Environment
            </label>
            <Select
              value={environment}
              onValueChange={(v) =>
                setValue("environment", v as "staging" | "production" | "development", {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="staging">Staging</SelectItem>
                <SelectItem value="production">Production</SelectItem>
                <SelectItem value="development">Development</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Or describe in natural language
            </label>
            <Textarea
              placeholder="'Run the staging validator and notify me if it fails...'"
              rows={3}
              {...register("naturalLanguage")}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 size={14} className="mr-2 animate-spin" />}
              Trigger job
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
