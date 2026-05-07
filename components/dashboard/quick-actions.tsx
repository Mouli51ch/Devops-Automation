"use client";

import Link from "next/link";
import { Play, List, MessageSquare } from "lucide-react";

interface QuickActionsProps {
  onTriggerJob: () => void;
}

export function QuickActions({ onTriggerJob }: QuickActionsProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 gap-2">
        <button
          onClick={onTriggerJob}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors"
        >
          <Play size={14} />
          Trigger Job
        </button>
        <Link
          href="/jobs"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-border text-xs font-semibold hover:bg-secondary transition-colors"
        >
          <List size={14} />
          View All Jobs
        </Link>
        <Link
          href="/chat"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-border text-xs font-semibold hover:bg-secondary transition-colors"
        >
          <MessageSquare size={14} />
          Open Chat
        </Link>
      </div>
    </div>
  );
}
