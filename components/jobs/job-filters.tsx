"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { JobFilters as JobFiltersType, JobStatus, TriggerSource } from "@/lib/types";

interface JobFiltersProps {
  filters: JobFiltersType;
  onFilterChange: (filters: JobFiltersType) => void;
}

export function JobFilters({ filters, onFilterChange }: JobFiltersProps) {
  const [searchInput, setSearchInput] = useState(filters.search ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== (filters.search ?? "")) {
        onFilterChange({ ...filters, search: searchInput });
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      <div className="relative flex-1 max-w-sm">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search jobs by name or ID..."
          className="pl-9 h-9 text-sm"
        />
      </div>

      <Select
        value={filters.status ?? "all"}
        onValueChange={(v) =>
          onFilterChange({ ...filters, status: v as JobStatus | "all" })
        }
      >
        <SelectTrigger className="w-[150px] h-9 text-sm">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="running">Running</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
          <SelectItem value="queued">Queued</SelectItem>
          <SelectItem value="retrying">Retrying</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.triggeredBy ?? "all"}
        onValueChange={(v) =>
          onFilterChange({ ...filters, triggeredBy: v as TriggerSource | "all" })
        }
      >
        <SelectTrigger className="w-[160px] h-9 text-sm">
          <SelectValue placeholder="Triggered by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All sources</SelectItem>
          <SelectItem value="openclaw">OpenClaw</SelectItem>
          <SelectItem value="manual">Manual</SelectItem>
          <SelectItem value="cron">Cron</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.sort ?? "date"}
        onValueChange={(v) => onFilterChange({ ...filters, sort: v as "date" | "duration" | "name" })}
      >
        <SelectTrigger className="w-[140px] h-9 text-sm">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="date">Newest first</SelectItem>
          <SelectItem value="duration">Duration</SelectItem>
          <SelectItem value="name">Name (A-Z)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
