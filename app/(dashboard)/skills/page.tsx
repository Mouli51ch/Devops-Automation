"use client";

import { useState } from "react";
import { useAsyncData } from "@/hooks/use-async-data";
import { fetchSkills } from "@/lib/api";
import { SkillCard } from "@/components/skills/skill-card";
import { SkillLogModal } from "@/components/skills/skill-log-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCard } from "@/components/shared/error-card";
import { EmptyState } from "@/components/shared/empty-state";
import type { OpenClawSkill } from "@/lib/types";

export default function SkillsPage() {
  const { data: skills, loading, error, refetch } = useAsyncData(fetchSkills);
  const [selected, setSelected] = useState<OpenClawSkill | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openLogs = (skill: OpenClawSkill) => {
    setSelected(skill);
    setModalOpen(true);
  };

  const active = skills?.filter((s) => s.status === "active").length ?? 0;
  const scheduled = skills?.filter((s) => s.status === "scheduled").length ?? 0;
  const idle = skills?.filter((s) => s.status === "idle").length ?? 0;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">OpenClaw Skills</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Modular automation units — shell scripts and Node.js skills that OpenClaw invokes on your behalf.
        </p>
      </div>

      {!loading && skills && (
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-6 text-sm flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[color:var(--color-success)]" />
            <span className="font-semibold tabular-nums">{active}</span>
            <span className="text-muted-foreground">active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-semibold tabular-nums">{scheduled}</span>
            <span className="text-muted-foreground">scheduled</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-muted-foreground" />
            <span className="font-semibold tabular-nums">{idle}</span>
            <span className="text-muted-foreground">idle</span>
          </div>
          <div className="ml-auto text-muted-foreground text-xs">
            {skills.length} skills registered · 0 errors
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorCard message={error} onRetry={refetch} />
      ) : !skills || skills.length === 0 ? (
        <EmptyState title="No skills registered" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} onViewLogs={openLogs} />
          ))}
        </div>
      )}

      <SkillLogModal skill={selected} open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
