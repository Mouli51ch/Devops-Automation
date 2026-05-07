"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OpenClawChat } from "@/components/chat/openclaw-chat";

function ChatContent() {
  const params = useSearchParams();
  const prefill = params.get("ask") ?? undefined;
  return (
    <div className="h-full">
      <OpenClawChat fullPage prefill={prefill} />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatContent />
    </Suspense>
  );
}
