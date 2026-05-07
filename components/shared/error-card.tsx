"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorCard({ message = "Something went wrong", onRetry }: ErrorCardProps) {
  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6 flex flex-col items-center gap-3 text-center">
      <AlertCircle size={24} className="text-destructive" />
      <p className="text-sm font-medium text-destructive">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors"
        >
          <RefreshCw size={14} />
          Try again
        </button>
      )}
    </div>
  );
}
