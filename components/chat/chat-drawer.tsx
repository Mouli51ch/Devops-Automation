"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { OpenClawChat } from "@/components/chat/openclaw-chat";

interface ChatDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatDrawer({ open, onOpenChange }: ChatDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 pt-4 pb-0">
          <SheetTitle>OpenClaw Chat</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-hidden">
          <OpenClawChat />
        </div>
      </SheetContent>
    </Sheet>
  );
}
