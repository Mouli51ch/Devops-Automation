"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Zap,
  Wrench,
  MessageSquare,
  GitBranch,
  Activity,
  Bell,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useJobStore } from "@/lib/job-store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Zap },
  { href: "/skills", label: "Skills", icon: Wrench },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/pipelines", label: "Pipelines", icon: GitBranch },
  { href: "/system", label: "System Health", icon: Activity },
  { href: "/alerts", label: "Alerts", icon: Bell },
];

export function Sidebar() {
  const pathname = usePathname();
  const { unreadAlertCount, unreadCriticalCount } = useJobStore();

  return (
    <aside className="hidden md:flex w-64 lg:w-64 md:w-16 flex-col border-r border-border bg-sidebar text-sidebar-foreground shrink-0">
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
          <Bot size={18} className="text-primary" />
        </div>
        <div className="hidden lg:block min-w-0">
          <div className="text-sm font-bold tracking-tight">OpenClaw</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
            AI Orchestration
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative",
                active
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground border border-transparent",
              )}
            >
              <Icon size={18} className="shrink-0" />
              <span className="hidden lg:inline truncate flex-1">{item.label}</span>
              {item.href === "/alerts" && unreadAlertCount > 0 && (
                <span
                  className={cn(
                    "hidden lg:inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold text-white px-1",
                    unreadCriticalCount > 0 ? "bg-destructive" : "bg-primary",
                  )}
                >
                  {unreadAlertCount}
                </span>
              )}
              {item.href === "/alerts" && unreadCriticalCount > 0 && (
                <span className="lg:hidden absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-white shrink-0">
            MK
          </div>
          <div className="hidden lg:block min-w-0 flex-1">
            <div className="text-sm font-medium truncate">Mouli K</div>
            <div className="text-[11px] text-muted-foreground truncate">
              mouli@openclaw.dev
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
