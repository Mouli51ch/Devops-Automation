"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNavbar } from "@/components/layout/top-navbar";
import { ChatDrawer } from "@/components/chat/chat-drawer";
import { JobStoreProvider } from "@/lib/job-store";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <JobStoreProvider>
      <div className="flex h-screen bg-background text-foreground">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <TopNavbar onToggleChat={() => setChatOpen(true)} />
          <main className="flex-1 overflow-auto">
            <div className="page-fade-in">{children}</div>
          </main>
        </div>
        <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} />
      </div>
    </JobStoreProvider>
  );
}
