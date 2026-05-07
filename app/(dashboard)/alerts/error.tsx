"use client";

import { ErrorCard } from "@/components/shared/error-card";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-8">
      <ErrorCard message={error.message} onRetry={reset} />
    </div>
  );
}
