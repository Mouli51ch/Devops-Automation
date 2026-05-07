"use client";

import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { NotificationPopover } from "@/components/notifications/notification-popover";

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/jobs": "Jobs",
  "/skills": "OpenClaw Skills",
  "/chat": "OpenClaw Chat",
  "/pipelines": "Pipelines",
  "/system": "System Health",
  "/alerts": "Alerts",
};

function titleFor(pathname: string): string {
  if (pathname.startsWith("/jobs/") && pathname !== "/jobs") return "Job Detail";
  for (const [prefix, title] of Object.entries(routeTitles)) {
    if (pathname === prefix) return title;
  }
  if (pathname.startsWith("/jobs")) return "Jobs";
  return "Dashboard";
}

interface TopNavbarProps {
  onToggleChat: () => void;
}

export function TopNavbar({ onToggleChat }: TopNavbarProps) {
  const pathname = usePathname();
  const title = titleFor(pathname);

  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-4 min-w-0">
        <h1 className="text-lg font-semibold tracking-tight truncate">{title}</h1>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)] border border-[color:var(--color-warning)]/30">
          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-warning)]" />
          Staging
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={onToggleChat}
          className="h-9 w-9 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors relative"
          aria-label="Open OpenClaw chat"
        >
          <MessageSquare size={18} />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[color:var(--color-success)] animate-pulse" />
        </button>
        <NotificationPopover />
        <div className="hidden sm:flex items-center gap-2.5 ml-2 pl-3 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[11px] font-bold text-white">
            MK
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">Mouli K</div>
          </div>
        </div>
      </div>
    </header>
  );
}
